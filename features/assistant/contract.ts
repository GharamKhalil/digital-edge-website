import {z} from 'zod';
export const chatRequestSchema=z.object({message:z.string().trim().min(2).max(600),lang:z.enum(['ar','en']).default('ar')}).strict();
export const chatReplySchema=z.object({mode:z.literal('local'),answer:z.string().min(1).max(4000),links:z.array(z.object({label:z.string().min(1).max(180),href:z.string().max(1000).refine(value=>value.startsWith('/')&&!value.startsWith('//'))})).max(4)});
