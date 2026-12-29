import type {MetadataRoute} from "next";
export const dynamic="force-static";
const base="https://knotframe-studio.onrender.com";
export default function sitemap():MetadataRoute.Sitemap{
 const routes=["/","/home/","/about/","/services/","/solutions/","/templates/","/work/","/pricing/","/contact/"];
 return routes.map(path=>({url:base+path,changeFrequency:"monthly",priority:path==="/"?1:path==="/home/"?0.95:0.75}));
}