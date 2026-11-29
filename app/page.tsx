import {staticPageMetadata} from '../lib/page-metadata';
import {Site} from '../components/site';
import Home from '../features/home/Home';
import {listProjectCollections} from '../lib/server';
export const dynamic='force-dynamic';
export const generateMetadata = staticPageMetadata('/');

export default async function Page(){const {projects,managed}=await listProjectCollections();return <Site><Home projects={projects} managedProjects={managed}/></Site>}
