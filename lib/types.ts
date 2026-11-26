export type Lang='ar'|'en';
export type Service={slug:string;ar:string;en:string;heading:string;headingEn:string;description:string;descriptionEn:string;asset:string;icon:string;features:string[];featuresEn:string[];demo:string};
export type Project={id:string;slug:string;title:string;titleEn?:string;description:string;descriptionEn?:string;category:string;kind:string;cover:string;challenge?:string;scope?:string;gallery?:string[];demo?:string;url?:string;demoUrl?:string;videoUrl?:string;order?:number;featured?:boolean;published?:boolean;archived?:boolean;createdAt?:string;};
