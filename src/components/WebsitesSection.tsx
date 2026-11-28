import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import type { WebsiteItem } from '../types';

interface WebsitesSectionProps {
  websites: WebsiteItem[];
}

const WebsitesSection: React.FC<WebsitesSectionProps> = ({ websites }) => {
  return (
    <section id="websites" className="border-b border-white/10 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-medium text-emerald-400">Interactive Web Projects</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Websites Portfolio
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-400">
            Curated web applications, science simulators, and technical documentation hubs linked directly from refatsweb.com.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {websites.map((site) => {
            let host = site.url;
            try {
              host = new URL(site.url).hostname.replace(/^www\./, '');
            } catch {
              host = site.url;
            }

            return (
              <div
                key={site.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1422] p-6 transition-colors hover:border-emerald-500/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Globe className="h-4 w-4 text-blue-400" />
                      <span className="font-medium text-emerald-300">{site.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-400 truncate max-w-[180px]">
                        {host}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    {site.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {site.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-4">
                  <span className="font-mono text-xs text-slate-400">
                    {site.techStack || 'Web Application'}
                  </span>

                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:from-blue-500 hover:to-emerald-500 transition-all whitespace-nowrap shrink-0"
                  >
                    <span>Visit Website</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WebsitesSection;
