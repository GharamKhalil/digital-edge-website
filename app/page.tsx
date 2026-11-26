import {Suspense} from 'react';
import {Site} from '../components/site';
import Home from '../features/home/Home';
import {listProjects} from '../lib/server';
export const dynamic='force-dynamic';
export default async function Page(){const projects=await listProjects();return <Suspense><Site><Home projects={projects}/></Site></Suspense>}
