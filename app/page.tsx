import {Site} from '../components/site';
import Home from '../features/home/Home';
import {listProjectCollections} from '../lib/server';
export const dynamic='force-dynamic';
export const metadata={description:'ديجيتال إيدج تصمم وتطور وتشغّل حلولًا رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية: مواقع وتطبيقات ومتاجر وأنظمة وأتمتة.'};

export default async function Page(){const {projects,managed}=await listProjectCollections();return <Site><Home projects={projects} managedProjects={managed}/></Site>}
