import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  HERO_SLIDES,
  ISLAMIC_SPOTLIGHT_SLIDES,
  SEED_APPS,
  SEED_FORMULAS,
  SEED_ISLAMIC_RESOURCES,
  SEED_POSTS,
  SEED_WEBSITES,
} from './data/seedData';
import {
  OperationType,
  auth,
  db,
  logFirestoreError,
} from './firebase';
import type {
  ApkAppItem,
  CmsCollectionState,
  EngagementEntry,
  EngagementMap,
  FormulaItem,
  HeroSlide,
  IslamicResource,
  IslamicSpotlightSlide,
  PostItem,
  WebsiteItem,
} from './types';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import HeroSlideshow from './components/HeroSlideshow';
import HeroDetailModal from './components/HeroDetailModal';
import PostsSection from './components/PostsSection';
import PostModal from './components/PostModal';
import FormulasSection from './components/FormulasSection';
import IslamicSection from './components/IslamicSection';
import AppsSection from './components/AppsSection';
import WebsitesSection from './components/WebsitesSection';
import AdminModal, { type AdminTab } from './components/AdminModal';
import AdminPasscodeModal from './components/AdminPasscodeModal';
import CornerAI from './components/CornerAI';
import { ApiUnavailableError, fetchApiJson, hasExternalApi } from './lib/api';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'refat-app'
  );
}

const VISITOR_ID_STORAGE_KEY = 'refat_visitor_id';
const STATIC_ENGAGEMENT_STORAGE_KEY = 'refat_static_engagement_v1';

function getOrCreateVisitorId(): string {
  const randomId = () =>
    `v-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const created = randomId();
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return randomId();
  }
}

function readLocalEngagement(): EngagementMap {
  try {
    const raw = window.localStorage.getItem(STATIC_ENGAGEMENT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as EngagementMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalEngagement(map: EngagementMap): void {
  try {
    window.localStorage.setItem(STATIC_ENGAGEMENT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeCollection<T extends { id: string }>(
  cmsItems: T[],
  firestoreItems: T[],
  seedItems: T[],
  overrides: Record<string, Record<string, unknown>> | undefined,
  deletedIds: string[] | undefined
): T[] {
  const deletedSet = new Set(deletedIds ?? []);
  const combined = [...cmsItems, ...firestoreItems, ...seedItems];
  const seen = new Set<string>();
  const result: T[] = [];

  for (const item of combined) {
    if (deletedSet.has(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);
    const override = overrides?.[item.id];
    result.push(override ? ({ ...item, ...override } as T) : item);
  }
  return result;
}

const EMPTY_CMS: CmsCollectionState = {
  posts: [],
  formulas: [],
  apps: [],
  websites: [],
  islamicResources: [],
  heroSlides: [],
  islamicSlides: [],
  overrides: {},
  deletedIds: {},
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcodeModalOpen, setPasscodeModalOpen] = useState(false);

  const [selectedSlide, setSelectedSlide] = useState<HeroSlide | null>(null);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('post');

  const [dbPosts, setDbPosts] = useState<PostItem[]>([]);
  const [dbFormulas, setDbFormulas] = useState<FormulaItem[]>([]);
  const [dbApps, setDbApps] = useState<ApkAppItem[]>([]);
  const [dbWebsites, setDbWebsites] = useState<WebsiteItem[]>([]);
  const [localApkBlobs, setLocalApkBlobs] = useState<Record<string, string>>({});

  const [cmsState, setCmsState] = useState<CmsCollectionState>(EMPTY_CMS);
  const [engagement, setEngagement] = useState<EngagementMap>({});
  const [visitorId] = useState<string>(() => getOrCreateVisitorId());

  // Track secret trigger: click Faith & Discovery -> 3 Likes -> comment "admin"
  const [faithDiscoveryInteracted, setFaithDiscoveryInteracted] = useState(false);
  const [faithLikeClicks, setFaithLikeClicks] = useState(0);

  const fetchCms = useCallback(async () => {
    if (!hasExternalApi()) return;
    try {
      const data = await fetchApiJson<CmsCollectionState>('/api/cms');
      setCmsState({
        posts: data.posts ?? [],
        formulas: data.formulas ?? [],
        apps: data.apps ?? [],
        websites: data.websites ?? [],
        islamicResources: data.islamicResources ?? [],
        heroSlides: data.heroSlides ?? [],
        islamicSlides: data.islamicSlides ?? [],
        overrides: data.overrides ?? {},
        deletedIds: data.deletedIds ?? {},
      });
    } catch {
      // Fall back gracefully to seed + Firestore data
    }
  }, []);

  const fetchEngagement = useCallback(async () => {
    if (!hasExternalApi()) {
      setEngagement(readLocalEngagement());
      return;
    }
    try {
      const data = await fetchApiJson<EngagementMap>(
        `/api/engagement?visitorId=${encodeURIComponent(visitorId)}`
      );
      setEngagement(data);
    } catch {
      setEngagement(readLocalEngagement());
    }
  }, [visitorId]);

  useEffect(() => {
    void fetchCms();
    void fetchEngagement();
  }, [fetchCms, fetchEngagement]);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.email && currentUser.emailVerified) {
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'Creator').slice(0, 100),
              email: currentUser.email.slice(0, 200),
              ...(currentUser.photoURL
                ? { photoURL: currentUser.photoURL.slice(0, 500) }
                : {}),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(
              userRef,
              {
                displayName: (currentUser.displayName || 'Creator').slice(0, 100),
                ...(currentUser.photoURL
                  ? { photoURL: currentUser.photoURL.slice(0, 500) }
                  : {}),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          }
        } catch (err) {
          console.warn('User profile sync skipped:', err);
        }
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    const postsQuery = query(
      collection(db, 'posts'),
      where('isPublished', '==', true)
    );
    const unsubPosts = onSnapshot(
      postsQuery,
      (snapshot) => {
        const items: PostItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            category: data.category || 'Science',
            summary: String(data.summary || ''),
            content: String(data.content || ''),
            imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
            readTime: String(data.readTime || '4 min read'),
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || 'Refat'),
            isPublished: Boolean(data.isPublished),
            createdAtLabel: 'Community',
          };
        });
        setDbPosts(items);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, 'posts');
      }
    );

    const formulasQuery = query(
      collection(db, 'formulas'),
      where('isPublished', '==', true)
    );
    const unsubFormulas = onSnapshot(
      formulasQuery,
      (snapshot) => {
        const items: FormulaItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            category: data.category || 'Algebra',
            latex: String(data.latex || ''),
            explanation: String(data.explanation || ''),
            variables: data.variables ? String(data.variables) : undefined,
            authorId: String(data.authorId || ''),
            isPublished: Boolean(data.isPublished),
          };
        });
        setDbFormulas(items);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, 'formulas');
      }
    );

    const appsQuery = query(
      collection(db, 'apps'),
      where('isPublished', '==', true)
    );
    const unsubApps = onSnapshot(
      appsQuery,
      (snapshot) => {
        const items: ApkAppItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          const name = String(data.name || 'App');
          return {
            id: d.id,
            slug: slugify(name),
            name,
            version: String(data.version || 'v1.0.0'),
            size: String(data.size || '5.0 MB'),
            packageName: String(data.packageName || 'com.refat.app'),
            description: String(data.description || ''),
            fileName: String(data.fileName || `${slugify(name)}.apk`),
            iconTheme: data.iconTheme || 'blue',
            authorId: String(data.authorId || ''),
            isPublished: Boolean(data.isPublished),
          };
        });
        setDbApps(items);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, 'apps');
      }
    );

    const websitesQuery = query(
      collection(db, 'websites'),
      where('isPublished', '==', true)
    );
    const unsubWebsites = onSnapshot(
      websitesQuery,
      (snapshot) => {
        const items: WebsiteItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            url: String(data.url || 'https://refatsweb.com'),
            category: String(data.category || 'Web Project'),
            description: String(data.description || ''),
            techStack: data.techStack ? String(data.techStack) : undefined,
            authorId: String(data.authorId || ''),
            isPublished: Boolean(data.isPublished),
          };
        });
        setDbWebsites(items);
      },
      (error) => {
        logFirestoreError(error, OperationType.LIST, 'websites');
      }
    );

    return () => {
      unsubPosts();
      unsubFormulas();
      unsubApps();
      unsubWebsites();
    };
  }, []);

  const allPosts = useMemo(
    () =>
      mergeCollection<PostItem>(
        cmsState.posts,
        dbPosts,
        SEED_POSTS,
        cmsState.overrides.posts,
        cmsState.deletedIds.posts
      ),
    [cmsState, dbPosts]
  );

  const allFormulas = useMemo(
    () =>
      mergeCollection<FormulaItem>(
        cmsState.formulas,
        dbFormulas,
        SEED_FORMULAS,
        cmsState.overrides.formulas,
        cmsState.deletedIds.formulas
      ),
    [cmsState, dbFormulas]
  );

  const allApps = useMemo(
    () =>
      mergeCollection<ApkAppItem>(
        cmsState.apps,
        dbApps,
        SEED_APPS,
        cmsState.overrides.apps,
        cmsState.deletedIds.apps
      ).map((app) => ({
        ...app,
        localBlobUrl: localApkBlobs[app.id],
      })),
    [cmsState, dbApps, localApkBlobs]
  );

  const allWebsites = useMemo(
    () =>
      mergeCollection<WebsiteItem>(
        cmsState.websites,
        dbWebsites,
        SEED_WEBSITES,
        cmsState.overrides.websites,
        cmsState.deletedIds.websites
      ),
    [cmsState, dbWebsites]
  );

  const allHeroSlides = useMemo(
    () =>
      mergeCollection<HeroSlide>(
        cmsState.heroSlides,
        [],
        HERO_SLIDES,
        cmsState.overrides.heroSlides,
        cmsState.deletedIds.heroSlides
      ),
    [cmsState]
  );

  const allIslamicResources = useMemo(
    () =>
      mergeCollection<IslamicResource>(
        cmsState.islamicResources,
        [],
        SEED_ISLAMIC_RESOURCES,
        cmsState.overrides.islamicResources,
        cmsState.deletedIds.islamicResources
      ),
    [cmsState]
  );

  const allIslamicSlides = useMemo(
    () =>
      mergeCollection<IslamicSpotlightSlide>(
        cmsState.islamicSlides,
        [],
        ISLAMIC_SPOTLIGHT_SLIDES,
        cmsState.overrides.islamicSlides,
        cmsState.deletedIds.islamicSlides
      ),
    [cmsState]
  );

  const isFaithTarget = (targetId: string) =>
    targetId === 'islamic:islamic-spotlight-faith-math' ||
    targetId === 'slide:islamic-faith-discovery';

  const handleLike = async (targetId: string) => {
    const currentEntry = engagement[targetId];
    const prevUserLikes = Math.max(0, Math.min(3, currentEntry?.userLikes ?? 0));
    const optimisticNextUserLikes = prevUserLikes >= 3 ? 0 : prevUserLikes + 1;

    if (isFaithTarget(targetId)) {
      setFaithDiscoveryInteracted(true);
      setFaithLikeClicks(optimisticNextUserLikes);
    }

    // Optimistic 3-like limit + 4th-click reset to 0 (also persisted locally in static mode)
    setEngagement((prev) => {
      const curr = prev[targetId] ?? { likes: 0, userLikes: 0, comments: [] };
      const currUser = Math.max(0, Math.min(3, curr.userLikes ?? 0));
      const nextUser = currUser >= 3 ? 0 : currUser + 1;
      const nextLikes =
        currUser >= 3
          ? Math.max(0, curr.likes - currUser)
          : curr.likes + 1;
      const nextMap: EngagementMap = {
        ...prev,
        [targetId]: { ...curr, likes: nextLikes, userLikes: nextUser },
      };
      writeLocalEngagement(nextMap);
      return nextMap;
    });

    if (!hasExternalApi()) return;

    try {
      const updated = await fetchApiJson<EngagementEntry & { targetId: string }>(
        `/api/engagement/${encodeURIComponent(targetId)}/like`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId }),
        }
      );
      setEngagement((prev) => {
        const nextMap: EngagementMap = {
          ...prev,
          [targetId]: {
            likes: updated.likes,
            userLikes: updated.userLikes ?? optimisticNextUserLikes,
            comments: updated.comments,
          },
        };
        writeLocalEngagement(nextMap);
        return nextMap;
      });
      if (isFaithTarget(targetId) && typeof updated.userLikes === 'number') {
        setFaithLikeClicks(updated.userLikes);
      }
    } catch {
      // Keep local/optimistic count when static or offline
    }
  };

  const handleAddComment = async (
    targetId: string,
    text: string,
    author: string
  ): Promise<'admin-trigger' | 'posted'> => {
    const cleaned = text.trim().toLowerCase();
    const targetUserLikes = engagement[targetId]?.userLikes ?? 0;
    if (
      isFaithTarget(targetId) &&
      faithDiscoveryInteracted &&
      (faithLikeClicks === 3 || targetUserLikes === 3) &&
      cleaned === 'admin'
    ) {
      setFaithLikeClicks(0);
      setPasscodeModalOpen(true);
      return 'admin-trigger';
    }

    const postLocally = () => {
      const trimmedText = text.trim().slice(0, 1000);
      const trimmedAuthor = (author.trim() || 'Visitor').slice(0, 60);
      if (!trimmedText) {
        throw new Error('Comment cannot be empty.');
      }
      const newComment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        targetId,
        author: trimmedAuthor,
        text: trimmedText,
        createdAt: new Date().toISOString(),
      };
      setEngagement((prev) => {
        const curr = prev[targetId] ?? { likes: 0, userLikes: 0, comments: [] };
        const nextMap: EngagementMap = {
          ...prev,
          [targetId]: {
            ...curr,
            comments: [newComment, ...(curr.comments ?? [])].slice(0, 200),
          },
        };
        writeLocalEngagement(nextMap);
        return nextMap;
      });
      return 'posted' as const;
    };

    if (!hasExternalApi()) {
      return postLocally();
    }

    try {
      const data = await fetchApiJson<EngagementEntry>(
        `/api/engagement/${encodeURIComponent(targetId)}/comment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, author, visitorId }),
        }
      );

      setEngagement((prev) => {
        const nextMap: EngagementMap = {
          ...prev,
          [targetId]: {
            likes: data.likes,
            userLikes: data.userLikes ?? prev[targetId]?.userLikes ?? 0,
            comments: data.comments,
          },
        };
        writeLocalEngagement(nextMap);
        return nextMap;
      });
      return 'posted';
    } catch (err) {
      if (err instanceof ApiUnavailableError) {
        return postLocally();
      }
      throw err;
    }
  };

  const handleDeleteComment = async (targetId: string, commentId: string) => {
    if (!adminToken || !hasExternalApi()) return;
    try {
      const data = await fetchApiJson<EngagementEntry>(
        `/api/admin/engagement/${encodeURIComponent(targetId)}/comment/${encodeURIComponent(commentId)}?visitorId=${encodeURIComponent(visitorId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      setEngagement((prev) => {
        const nextMap: EngagementMap = {
          ...prev,
          [targetId]: {
            likes: data.likes,
            userLikes: data.userLikes ?? prev[targetId]?.userLikes ?? 0,
            comments: data.comments,
          },
        };
        writeLocalEngagement(nextMap);
        return nextMap;
      });
    } catch {
      // Ignore transient errors
    }
  };

  const handleRegisterLocalApkBlob = (appId: string, blobUrl: string) => {
    setLocalApkBlobs((prev) => ({ ...prev, [appId]: blobUrl }));
  };

  const openAdminAtTab = (tab: AdminTab) => {
    setAdminTab(tab);
    setAdminOpen(true);
  };

  const handleSelectHeroSlide = (slide: HeroSlide) => {
    if (slide.id === 'islamic-faith-discovery') {
      setFaithDiscoveryInteracted(true);
    }
    setSelectedSlide(slide);
  };

  const handleUnlockAdmin = (token: string) => {
    setAdminToken(token);
    setPasscodeModalOpen(false);
    setSelectedSlide(null);
    setSelectedPost(null);
    setAdminTab('post');
    setAdminOpen(true);
  };

  const anyModalOpen = Boolean(
    selectedSlide || selectedPost || adminOpen || passcodeModalOpen
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#070B12] text-slate-100">
        <Navbar onOpenAdmin={() => openAdminAtTab('post')} />

        <main>
          <HeroSlideshow
            slides={allHeroSlides}
            onSelectSlide={handleSelectHeroSlide}
            isModalOpen={anyModalOpen}
            engagement={engagement}
            onLike={handleLike}
          />

          {/* Discipline Index Strip */}
          <section
            aria-label="Resource Directory"
            className="border-b border-white/10 bg-[#080D17]"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
              <a
                href="#posts"
                className="group block px-6 py-6 transition-colors hover:bg-white/[0.03]"
              >
                <p className="font-mono text-xs text-blue-400 tabular-nums">
                  01 · {allPosts.length} Articles
                </p>
                <h2 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-blue-300 transition-colors">
                  Science &amp; Engineering Posts
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Relativity, prime geometry, and systems code.
                </p>
              </a>

              <a
                href="#formulas"
                className="group block px-6 py-6 transition-colors hover:bg-white/[0.03]"
              >
                <p className="font-mono text-xs text-emerald-400 tabular-nums">
                  02 · {allFormulas.length} Equations
                </p>
                <h2 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-emerald-300 transition-colors">
                  Mathematical Formulas Vault
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  KaTeX equations with instant LaTeX copy.
                </p>
              </a>

              <a
                href="#islamic"
                className="group block px-6 py-6 transition-colors hover:bg-white/[0.03]"
              >
                <p className="font-mono text-xs text-emerald-400 tabular-nums">
                  03 · {allIslamicSlides.length} Slides · {allIslamicResources.length} Studies
                </p>
                <h2 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-emerald-300 transition-colors">
                  Islamic Corner
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Daily duas, reflections, and Golden Age scholars.
                </p>
              </a>

              <a
                href="#apps"
                className="group block px-6 py-6 transition-colors hover:bg-white/[0.03]"
              >
                <p className="font-mono text-xs text-blue-400 tabular-nums">
                  04 · {allApps.length} APKs / {allWebsites.length} Sites
                </p>
                <h2 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-blue-300 transition-colors">
                  Android &amp; Web Portfolio
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Direct .APK releases and interactive web tools.
                </p>
              </a>
            </div>
          </section>

          <PostsSection
            posts={allPosts}
            onSelectPost={setSelectedPost}
            engagement={engagement}
            onLike={handleLike}
          />

          <FormulasSection
            formulas={allFormulas}
            engagement={engagement}
            onLike={handleLike}
            onAddComment={handleAddComment}
            isAdmin={Boolean(adminToken)}
            onDeleteComment={handleDeleteComment}
          />

          <IslamicSection
            resources={allIslamicResources}
            spotlightSlides={allIslamicSlides}
            engagement={engagement}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onFaithDiscoveryInteract={() => setFaithDiscoveryInteracted(true)}
            isAdmin={Boolean(adminToken)}
            onDeleteComment={handleDeleteComment}
          />

          <AppsSection
            apps={allApps}
            onOpenUploadApk={() => openAdminAtTab('app')}
          />

          <WebsitesSection websites={allWebsites} />
        </main>

        <footer className="border-t border-white/10 bg-[#05080F] pt-14 pb-24 sm:pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 md:grid-cols-3">
              <div>
                <a
                  href="#home"
                  className="font-display text-2xl font-extrabold tracking-tight text-white"
                >
                  Refat
                </a>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
                  <span className="text-slate-200 font-medium">refatsweb.com</span> is an independent portfolio and educational archive dedicated to mathematics, physics, Islamic knowledge, and software engineering.
                </p>
              </div>

              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Explore Sections
                </h3>
                <ul className="mt-3 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-slate-400">
                  <li>
                    <a href="#home" className="hover:text-white transition-colors">
                      Home
                    </a>
                  </li>
                  <li>
                    <a href="#posts" className="hover:text-white transition-colors">
                      Posts
                    </a>
                  </li>
                  <li>
                    <a href="#formulas" className="hover:text-white transition-colors">
                      Formulas
                    </a>
                  </li>
                  <li>
                    <a href="#islamic" className="hover:text-white transition-colors">
                      Islamic
                    </a>
                  </li>
                  <li>
                    <a href="#apps" className="hover:text-white transition-colors">
                      Apps (.APK)
                    </a>
                  </li>
                  <li>
                    <a href="#websites" className="hover:text-white transition-colors">
                      Websites
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Creator Workspace
                </h3>
                <p className="mt-3 text-sm text-slate-400">
                  Manage published articles, formulas, Android .APK builds, and portfolio links.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openAdminAtTab('post')}
                    className="rounded-lg border border-white/15 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:border-blue-400/50 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Open Admin / Upload
                  </button>
                  <a
                    href="#home"
                    className="rounded-lg border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    Back to Top
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
              <p>
                &copy; {new Date().getFullYear()} Refat &middot; refatsweb.com. All rights reserved.
              </p>
              <p className="text-slate-500">
                Mathematics, Science, Islamic Studies &amp; Software Engineering
              </p>
            </div>
          </div>
        </footer>

        <HeroDetailModal
          slide={selectedSlide}
          onClose={() => setSelectedSlide(null)}
          engagement={engagement}
          onLike={handleLike}
          onAddComment={handleAddComment}
          isAdmin={Boolean(adminToken)}
          onDeleteComment={handleDeleteComment}
        />

        <PostModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          engagement={engagement}
          onLike={handleLike}
          onAddComment={handleAddComment}
          isAdmin={Boolean(adminToken)}
          onDeleteComment={handleDeleteComment}
        />

        <AdminModal
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
          user={user}
          adminToken={adminToken}
          onSetAdminToken={setAdminToken}
          onOpenPasscodeModal={() => setPasscodeModalOpen(true)}
          onRefreshCms={fetchCms}
          initialTab={adminTab}
          posts={allPosts}
          formulas={allFormulas}
          apps={allApps}
          websites={allWebsites}
          slides={allHeroSlides}
          islamicResources={allIslamicResources}
          onRegisterLocalApkBlob={handleRegisterLocalApkBlob}
        />

        <AdminPasscodeModal
          isOpen={passcodeModalOpen}
          onClose={() => setPasscodeModalOpen(false)}
          onUnlock={handleUnlockAdmin}
        />

        <CornerAI />
      </div>
    </ErrorBoundary>
  );
}
