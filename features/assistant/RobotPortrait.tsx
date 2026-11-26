import {brand} from '../../config/brand';
// Alpha bounds measured from the current asset (1219×1290). Two transparent pixels
// surround every nonzero-alpha pixel: no part of the robot is cut or recolored.
// Re-measure this viewBox if the source image is replaced.
export default function RobotPortrait(){
  return <svg className="robot-portrait" viewBox="41 21 1128 1259" width={140} height={156} aria-hidden="true" focusable="false"><image href={brand.robot} width={1219} height={1290}/></svg>;
}
