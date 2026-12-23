"use client";
import {LanguageProvider} from "./i18n";
import type {ReactNode} from "react";
export function Providers({children}:{children:ReactNode}){return <LanguageProvider>{children}</LanguageProvider>}
