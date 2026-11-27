import {Suspense} from 'react';
import {Site} from '../components/site';
import Home from '../features/home/Home';
import {listProjectCollections} from '../lib/server';
export const dynamic='force-dynamic';
export default async function Page(){const {projects,managed}=await listProjectCollections();return <Suspense><Site><Home projects={projects} managedProjects={managed}/></Site></Suspense>}
