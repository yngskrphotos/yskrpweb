"use client";

import { useState } from "react";
import { categoryKey, getCollections } from "@/lib/collections";
import { imageSize, type Photo, type Project } from "@/lib/content";
import WatermarkedImage from "./WatermarkedImage";

const INITIAL_COUNT = 8;

export default function SelectedWork({
  projects,
  photos,
  categories,
  loading,
}: {
  projects: Project[];
  photos: Photo[];
  categories: string[];
  loading: boolean;
}) {
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(INITIAL_COUNT);

  const collections = getCollections(
    projects,
    photos,
    categories
  );

  const availableCategories = [
    ...new Map(
      [
        ...categories,
        ...collections.flatMap(
          (collection) => collection.categories
        ),
      ].map((name) => [categoryKey(name), name])
    ).values(),
  ].filter((name) =>
    collections.some((collection) =>
      collection.categories.some(
        (item) => categoryKey(item) === categoryKey(name)
      )
    )
  );

  const active = availableCategories.some(
    (name) => categoryKey(name) === category
  )
    ? category
    : "";

  const filtered = collections.filter(
    (collection) =>
      !active ||
      collection.categories.some(
        (name) => categoryKey(name) === active
      )
  );

  if (loading && !collections.length) {
    return null;
  }

  if (!collections.length) {
    return (
      <p className="mt-8 text-mute">
        No collections available yet.
      </p>
    );
  }

  return (
    <>
      {/* Category filters */}

      <div
        className="my-8 flex flex-wrap gap-2.5"
        role="group"
        aria-label="Filter collections by category"
      >
        {[
          { value: "", label: "All" },
          ...availableCategories.map((name) => ({
            value: categoryKey(name),
            label: name,
          })),
        ].map((option) => (
          <button
            type="button"
            key={option.value}
            aria-pressed={active === option.value}
            onClick={() => {
              setCategory(option.value);
              setLimit(INITIAL_COUNT);
            }}
            className={`border-2 border-ink px-4 py-2 font-semibold transition-colors ${
              active === option.value
                ? "bg-ink text-paper"
                : "hover:bg-paper"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Collections */}

      <div
        className="grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4"
        data-selected-work
      >
        {filtered.slice(0, limit).map((collection) => (
          <a
            key={collection.key}
            href={collection.href}
            data-collection-card
            className="group flex min-w-0 flex-col border-2 border-ink bg-paper transition-shadow hover:shadow-[4px_4px_0_var(--red)] focus-visible:shadow-[4px_4px_0_var(--red)]"
          >
            {/* Watermarked collection cover */}

            <div className="aspect-[4/3] overflow-hidden border-b-2 border-ink">
              <WatermarkedImage
                src={imageSize(collection.cover, 800)}
                alt=""
                loading="lazy"
                decoding="async"
                wrapperClassName="relative h-full w-full"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]"
              />
            </div>

            {/* Collection information */}

            <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
              <h3 className="!text-xl leading-tight sm:!text-2xl">
                {collection.title}
              </h3>

              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words text-sm text-mute">
                    {collection.categories.join(" / ")}
                  </p>

                  <p className="text-sm font-semibold">
                    {collection.photos.length}{" "}
                    {collection.photos.length === 1
                      ? "photo"
                      : "photos"}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="shrink-0 text-2xl font-semibold leading-none text-red transition-transform group-hover:translate-x-1"
                >
                  ↗
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      {filtered.length > limit && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() =>
              setLimit((count) => count + INITIAL_COUNT)
            }
            className="btn alt"
          >
            View more collections
          </button>
        </div>
      )}
    </>
  );
}
