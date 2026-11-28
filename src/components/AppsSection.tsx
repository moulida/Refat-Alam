import React, { useState } from 'react';
import JSZip from 'jszip';
import { Archive, Cpu, Download, Package, Plus, Smartphone } from 'lucide-react';
import type { ApkAppItem, ApkIconTheme } from '../types';
import { apiUrl, hasExternalApi } from '../lib/api';

interface AppsSectionProps {
  apps: ApkAppItem[];
  onOpenUploadApk: () => void;
}

const THEME_STYLES: Record<ApkIconTheme, string> = {
  blue: 'from-blue-600/25 to-blue-900/30 border-blue-500/30 text-blue-300',
  emerald: 'from-emerald-600/25 to-emerald-900/30 border-emerald-500/30 text-emerald-300',
  indigo: 'from-indigo-600/25 to-indigo-900/30 border-indigo-500/30 text-indigo-300',
  teal: 'from-teal-600/25 to-teal-900/30 border-teal-500/30 text-teal-300',
};

async function buildClientApkBlob(app: ApkAppItem): Promise<Blob> {
  const apkZip = new JSZip();
  apkZip.file(
    'AndroidManifest.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${app.packageName}"
    android:versionCode="1"
    android:versionName="${app.version}">
    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35" />
    <application android:label="${app.name}">
        <activity android:name=".MainActivity" android:exported="true" />
    </application>
</manifest>
`
  );
  apkZip.file(
    'META-INF/MANIFEST.MF',
    `Manifest-Version: 1.0\nCreated-By: refatsweb.com Build Pipeline\nPackage: ${app.packageName}\nVersion: ${app.version}\n`
  );
  apkZip.file(
    'classes.dex',
    `dex\n039\0${app.packageName}\n${app.name} v${app.version}\n`
  );
  apkZip.file(
    'assets/release-notes.json',
    JSON.stringify(
      {
        app: app.name,
        version: app.version,
        packageName: app.packageName,
        description: app.description,
        publisher: 'refatsweb.com',
      },
      null,
      2
    )
  );
  return apkZip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}

function triggerDownload(href: string, filename: string, revokeAfter = false) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revokeAfter) {
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
}

const AppsSection: React.FC<AppsSectionProps> = ({ apps, onOpenUploadApk }) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const buildDownloadQuery = (app: ApkAppItem) => {
    const params = new URLSearchParams({
      name: app.name,
      version: app.version,
      pkg: app.packageName,
      desc: app.description,
    });
    return params.toString();
  };

  const handleDownloadApk = async (app: ApkAppItem) => {
    setDownloadingId(`${app.id}-apk`);
    try {
      if (app.localBlobUrl) {
        triggerDownload(app.localBlobUrl, app.fileName);
      } else if (hasExternalApi()) {
        triggerDownload(
          apiUrl(`/api/download/apk/${encodeURIComponent(app.slug)}?${buildDownloadQuery(app)}`),
          app.fileName
        );
      } else {
        const blob = await buildClientApkBlob(app);
        triggerDownload(URL.createObjectURL(blob), app.fileName, true);
      }
    } finally {
      setTimeout(() => setDownloadingId(null), 700);
    }
  };

  const handleDownloadZipWithApk = async (app: ApkAppItem) => {
    setDownloadingId(`${app.id}-zip`);
    try {
      const zipName = app.fileName.replace(/\.apk$/i, '') + '.zip';
      if (app.localBlobUrl || !hasExternalApi()) {
        const apkBlob = app.localBlobUrl
          ? await (await fetch(app.localBlobUrl)).blob()
          : await buildClientApkBlob(app);
        const zip = new JSZip();
        zip.file(app.fileName, apkBlob);
        zip.file(
          'README.txt',
          `${app.name} (${app.version})\nPackage: ${app.packageName}\nIncludes: ${app.fileName}\n`
        );
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        triggerDownload(URL.createObjectURL(zipBlob), zipName, true);
      } else {
        triggerDownload(
          apiUrl(`/api/download/zip/${encodeURIComponent(app.slug)}?${buildDownloadQuery(app)}`),
          zipName
        );
      }
    } finally {
      setTimeout(() => setDownloadingId(null), 700);
    }
  };

  return (
    <section id="apps" className="border-b border-white/10 bg-[#090E18] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400">Android Builds</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Apps (.APK) Showcase
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
              Your personal Android .apk release shelf. Upload your own .apk files via Admin / Upload to publish them for instant .APK or .ZIP download.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenUploadApk}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-600/15 px-4 py-2.5 text-sm font-semibold text-blue-300 hover:bg-blue-600/25 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Upload Your .APK</span>
          </button>
        </div>

        {apps.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-[#0D1422] p-10 sm:p-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-600/15 text-blue-300">
              <Smartphone className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-white">
              No Apps Published Yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Sample apps were removed so you can publish your own Android builds. Click below to upload your .apk file, version, and description.
            </p>
            <button
              type="button"
              onClick={onOpenUploadApk}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-emerald-500 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add My First .APK</span>
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {apps.map((app) => {
              const themeClass = THEME_STYLES[app.iconTheme] ?? THEME_STYLES.blue;
              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1422] p-6 transition-colors hover:border-blue-500/35"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br ${themeClass}`}
                      >
                        {app.iconTheme === 'emerald' ? (
                          <Cpu className="h-7 w-7" />
                        ) : app.iconTheme === 'indigo' ? (
                          <Package className="h-7 w-7" />
                        ) : (
                          <Smartphone className="h-7 w-7" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-xl font-bold text-white truncate">
                          {app.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400 tabular-nums">
                          <span className="text-emerald-300">{app.version}</span>
                          <span aria-hidden="true">·</span>
                          <span>{app.size}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{app.packageName}</span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300">
                      {app.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/8 pt-4">
                    <button
                      type="button"
                      onClick={() => handleDownloadApk(app)}
                      className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      <span>
                        {downloadingId === `${app.id}-apk` ? 'Downloading...' : 'Download .APK'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadZipWithApk(app)}
                      className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg border border-white/15 bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-200 hover:border-emerald-400/50 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Archive className="h-4 w-4" />
                      <span>
                        {downloadingId === `${app.id}-zip` ? 'Packaging...' : 'Get .ZIP (.APK)'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default AppsSection;
