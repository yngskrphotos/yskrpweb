// Preserve old indexed/bookmarked starter project URLs.
// All portfolio rendering is handled by /work/ using published Sanity content.
import LegacyCollection from "@/components/LegacyCollection";
import localProjects from "@/content/projects.json";
export function generateStaticParams(){return localProjects.projects.map(project=>({slug:project.slug}))}
export default function LegacyProject({params}:{params:{slug:string}}){
 return <LegacyCollection slug={params.slug}/>;
}
