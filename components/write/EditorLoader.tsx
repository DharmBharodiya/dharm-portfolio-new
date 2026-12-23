"use client";

import dynamic from "next/dynamic";

/** Browser only: the editor starts from what this phone has saved. */
const EditorLoader = dynamic(() => import("./Editor"), { ssr: false });

export default EditorLoader;
