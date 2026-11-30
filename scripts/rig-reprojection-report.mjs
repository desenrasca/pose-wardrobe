import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { loadRealFit } from '../tests/helpers/loadAutoFit.mjs';

const JOINTS = [[11, 'shL'], [12, 'shR'], [13, 'elL'], [14, 'elR'], [15, 'wrL'], [16, 'wrR'],
    [23, 'hipL'], [24, 'hipR'], [25, 'knL'], [26, 'knR'], [27, 'anL'], [28, 'anR']];

function align(points) {
    let sw=0,ax=0,ay=0,ux=0,uy=0;
    for (const p of points) {
        sw+=p.weight; ax+=p.weight*p.model[0]; ay+=p.weight*p.model[1];
        ux+=p.weight*p.target[0]; uy+=p.weight*p.target[1];
    }
    if (!(sw>0)) throw new Error('No valid reference points');
    ax/=sw;ay/=sw;ux/=sw;uy/=sw;
    let numer=0,denom=0;
    for(const p of points) {
        const mx=p.model[0]-ax,my=p.model[1]-ay,tx=p.target[0]-ux,ty=p.target[1]-uy;
        numer+=p.weight*(mx*tx+my*ty);
        denom+=p.weight*(mx*mx+my*my);
    }
    if (!(denom>1e-10)) throw new Error('Degenerate model points');
    const scale=numer/denom;
    return {scale,tx:ux-scale*ax,ty:uy-scale*ay};
}

/** A front-view landmark residual, NOT the difference from manually verified ground truth.
 * Both models use the same 2D drawing detections for comparison.
 * Dynamic scale+translation avoids penalising model size and position.
 */
export async function frontRigReport(code='P-GL-001') {
    const data=JSON.parse(await readFile(new URL('../data/fits/autofit.json', import.meta.url),'utf8'));
    const detected=data[code]?.['正面']?.figures?.[0];
    if(!detected)throw new Error('Front MediaPipe detection not available: '+code);
    const {fit,RIG,getPose}=await loadRealFit();
    const pose=getPose(code);
    if(!pose)throw new Error('Unknown catalogue pose: '+code);
    const output={code,reference:'MediaPipe 2D front landmarks (not human-verified)',modes:{}};
    for(const mode of ['default','mediapipe','ik']) {
        const figure=fit.autoFit(pose,mode)?.figures?.[0];
        if(!figure)throw new Error('No figure for '+mode);
        const fk=RIG.fk(figure.rot,RIG.BODIES[0].b).P;
        const points=JOINTS.map(([index,name])=>({
            name, index, model:[fk[name][0],fk[name][1]],
            target:[detected.image[index][0]*900,-detected.image[index][1]*1200],
            weight:Math.max(0.05,detected.world[index][3]??0.05)
        }));
        const transform=align(points);
        const rows=points.map(p=>{
            const dx=transform.scale*p.model[0]+transform.tx-p.target[0];
            const dy=transform.scale*p.model[1]+transform.ty-p.target[1];
            return {joint:p.name,errorPx:+Math.hypot(dx,dy).toFixed(1),confidence:+p.weight.toFixed(2)};
        });
        const sw=points.reduce((a,b)=>a+b.weight,0);
        const rms=Math.sqrt(rows.reduce((sum,row,i)=>sum+points[i].weight*row.errorPx**2,0)/sw);
        const pt=name=>{const p=points.find(p=>p.name===name);return [transform.scale*p.model[0]+transform.tx,transform.scale*p.model[1]+transform.ty];};
        const ref=name=>points.find(p=>p.name===name).target;
        const avg=(a,b)=>(a[0]+b[0])/2;
        const hipOffset=avg(pt('hipL'),pt('hipR'))-avg(pt('shL'),pt('shR'));
        const refHipOffset=avg(ref('hipL'),ref('hipR'))-avg(ref('shL'),ref('shR'));
        output.modes[mode]={rmsPx:+rms.toFixed(1),hipMinusShoulderXpx:+hipOffset.toFixed(1),targetHipMinusShoulderXpx:+refHipOffset.toFixed(1),scale:+transform.scale.toFixed(3),joints:rows.sort((a,b)=>b.errorPx-a.errorPx)};
    }
    return output;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
    const report=await frontRigReport(process.argv[2]||'P-GL-001');
    console.log('Front projection relative to unverified detected 2D landmarks. Smaller residual is not necessarily better anatomy:');
    console.table(Object.fromEntries(Object.entries(report.modes).map(([k,v])=>[k,{rmsPx:v.rmsPx,hipMinusShoulderXpx:v.hipMinusShoulderXpx,targetHipMinusShoulderXpx:v.targetHipMinusShoulderXpx,scale:v.scale}])));
    console.table(report.modes.default.joints.map(x=>({joint:x.joint,defaultErrorPx:x.errorPx,rawMPErrorPx:report.modes.mediapipe.joints.find(y=>y.joint===x.joint).errorPx,frontFitErrorPx:report.modes.ik.joints.find(y=>y.joint===x.joint).errorPx,confidence:x.confidence})));
}
