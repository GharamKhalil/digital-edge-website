import {notFound} from 'next/navigation';import {Site} from '../../../components/site';import {Article} from '../../../features/insights/Article';import {articles} from '../../../content/articles';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const a=articles.find(x=>x.slug===slug);return {title:a?.ar,description:a?.intro};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!articles.some(x=>x.slug===slug))notFound();return <Site><Article slug={slug}/></Site>}
