"use client";

import {useEffect,useState} from "react";
import {useContent} from "@/components/ContentProvider";
import Gallery from "@/components/Gallery";
import {collectionPhotos} from "@/lib/collections";

type Selection = {project: string; category: string};

export default function Work() {
  const [selection, setSelection] = useState<Selection | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSelection({project: params.get("project") || "", category: params.get("category") || ""});
  }, []);
  const {content:{photos,projects},loading,failed} = useContent();
  const project = projects.find(item => item.slug === selection?.project);
  const independent = !selection?.project && selection?.category ? collectionPhotos(photos, selection.category) : [];
  const title = project?.title || independent[0]?.category;
  const images = project ? photos.filter(item => item.project === project.slug) : independent;
  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-16 md:px-12">
      <a href="/#portfolio" className="font-semibold underline">Back to selected work</a>
      {selection === null || loading ? <p className="mt-6">Loading collection…</p> : title ? (
        <>
          <h1 className="xerox mt-6 project-title">{title}</h1>
          {project?.intro && <p className="mt-8 max-w-prose text-xl">{project.intro}</p>}
          <p className="mb-8 mt-4 text-mute">{images.length} {images.length === 1 ? "photograph" : "photographs"}</p>
          <Gallery key={selection.project || selection.category} photos={images} categories={[]} filters={false}/>
        </>
      ) : failed ? <p className="mt-6">This collection could not be loaded. Please try again shortly.</p> : <h1 className="mt-8 project-title">Collection not found</h1>}
    </main>
  );
}
