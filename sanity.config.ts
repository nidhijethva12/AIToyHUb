"use client";

// Configuration for Sanity Studio, the admin panel served at /studio.

import { visionTool } from "@sanity/vision";
import { createElement } from "react";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, singletonTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";
import { LogoMark } from "./src/components/client/Header";

export default defineConfig({
  name: "default",
  title: "AIToyHub admin",
  // The site's robot mark, shown on the login screen and in the top bar.
  icon: () => createElement(LogoMark, { size: 28 }),
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Site settings is a single document, so hide it from "Create new".
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  document: {
    // Site settings can be edited and published, but not duplicated or deleted.
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType) ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action)) : actions,
  },
  plugins: [
    structureTool({ structure }),
    // A GROQ query playground, handy while learning GROQ. Admins only see it.
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
