export type Lang='ar'|'en';
export type Service={slug:string;ar:string;en:string;heading:string;headingEn:string;description:string;descriptionEn:string;asset:string;icon:string;features:string[];featuresEn:string[];demo:string};
export type Project={id:string;slug:string;title:string;titleEn?:string;description:string;descriptionEn?:string;category:string;kind:string;cover:string;challenge?:string;scope?:string;gallery?:string[];demo?:string;url?:string;demoUrl?:string;videoUrl?:string;order?:number;featured?:boolean;published?:boolean;archived?:boolean;createdAt?:string;
  sector?:string;coverAlt?:string;coverAltEn?:string;galleryCaptions?:{ar:string;en:string}[];technologies?:string[];
  challengeEn?:string;solution?:string;solutionEn?:string;scopeEn?:string;results?:string;resultsEn?:string;
  seoDescription?:string;seoDescriptionEn?:string;previousSlugs?:string[];everPublished?:boolean;};
