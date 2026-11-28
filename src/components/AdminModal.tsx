import React, { useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  FileCode2,
  FolderCode,
  Globe,
  KeyRound,
  Layers,
  LogOut,
  Mail,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sigma,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  OperationType,
  appleProvider,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import type {
  ApkAppItem,
  ApkIconTheme,
  FormulaCategory,
  FormulaItem,
  HeroSlide,
  HeroTopic,
  IslamicResource,
  PostCategory,
  PostItem,
  WebsiteItem,
} from '../types';
import { KatexFormula } from './MathText';

export type AdminTab =
  | 'post'
  | 'formula'
  | 'app'
  | 'website'
  | 'slide'
  | 'islamic'
  | 'files';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onOpenPasscodeModal: () => void;
  onRefreshCms: () => Promise<void>;
  initialTab?: AdminTab;
  posts: PostItem[];
  formulas: FormulaItem[];
  apps: ApkAppItem[];
  websites: WebsiteItem[];
  slides: HeroSlide[];
  islamicResources: IslamicResource[];
  onRegisterLocalApkBlob: (appId: string, blobUrl: string) => void;
}

function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Authentication failed.';
  if (raw.includes('auth/operation-not-allowed')) {
    return 'This sign-in provider is not enabled yet in Firebase Console. Open Firebase Console > Authentication > Sign-in method to enable Email/Password or Apple.';
  }
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Incorrect email or password. Please try again or reset your password.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Switch to Sign In.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password must be at least 6 characters.';
  }
  return raw;
}

const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  user,
  adminToken,
  onSetAdminToken,
  onOpenPasscodeModal,
  onRefreshCms,
  initialTab = 'post',
  posts,
  formulas,
  apps,
  websites,
  slides,
  islamicResources,
  onRegisterLocalApkBlob,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [authBusy, setAuthBusy] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Track editing item ID per tab
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSource, setEditingSource] = useState<'firestore' | 'cms' | null>(null);

  // Email/Password Firebase auth state
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  // Post fields
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState<PostCategory>('Physics');
  const [postReadTime, setPostReadTime] = useState('5 min read');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postSummary, setPostSummary] = useState('');
  const [postContent, setPostContent] = useState('');

  // Formula fields
  const [formulaTitle, setFormulaTitle] = useState('');
  const [formulaCategory, setFormulaCategory] = useState<FormulaCategory>('Physics');
  const [formulaLatex, setFormulaLatex] = useState('E = mc^2');
  const [formulaExplanation, setFormulaExplanation] = useState('');
  const [formulaVariables, setFormulaVariables] = useState('');

  // App (.APK) fields
  const [appName, setAppName] = useState('');
  const [appVersion, setAppVersion] = useState('v1.0.0');
  const [appSize, setAppSize] = useState('8.4 MB');
  const [appPackage, setAppPackage] = useState('com.refat.utility');
  const [appFileName, setAppFileName] = useState('RefatApp-v1.0.0.apk');
  const [appTheme, setAppTheme] = useState<ApkIconTheme>('blue');
  const [appDesc, setAppDesc] = useState('');
  const [pendingBlobUrl, setPendingBlobUrl] = useState<string | null>(null);

  // Website fields
  const [siteTitle, setSiteTitle] = useState('');
  const [siteUrl, setSiteUrl] = useState('https://');
  const [siteCategory, setSiteCategory] = useState('Interactive Tool');
  const [siteStack, setSiteStack] = useState('React · TypeScript · WebGL');
  const [siteDesc, setSiteDesc] = useState('');

  // Slide fields
  const [slideTopic, setSlideTopic] = useState<HeroTopic>('Physics');
  const [slideTitle, setSlideTitle] = useState('');
  const [slideKicker, setSlideKicker] = useState('refatsweb.com · Featured Topic');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideEquation, setSlideEquation] = useState('E = mc^2');
  const [slideImageUrl, setSlideImageUrl] = useState(
    '/src/assets/images/post_spacetime_physics_1795770666157.jpg'
  );
  const [slideAccent, setSlideAccent] = useState<'blue' | 'emerald'>('blue');
  const [slideArticleContent, setSlideArticleContent] = useState('');

  // Islamic resource fields
  const [islamicKind, setIslamicKind] =
    useState<IslamicResource['kind']>('Supplication (Dua)');
  const [islamicTitle, setIslamicTitle] = useState('');
  const [islamicArabic, setIslamicArabic] = useState('');
  const [islamicTranslit, setIslamicTranslit] = useState('');
  const [islamicTranslation, setIslamicTranslation] = useState('');
  const [islamicReference, setIslamicReference] = useState('');
  const [islamicNotes, setIslamicNotes] = useState('');

  // File editor state
  const [editableFiles, setEditableFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [fileLoading, setFileLoading] = useState(false);

  const hasWriteAccess = Boolean(adminToken || (user && user.emailVerified));

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setFeedback(null);
      setEditingId(null);
      setEditingSource(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !adminToken || activeTab !== 'files') return;
    setFileLoading(true);
    fetch('/api/admin/files', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => res.json())
      .then((data: { files?: string[]; error?: string }) => {
        if (data.files && data.files.length > 0) {
          setEditableFiles(data.files);
          if (!selectedFile || !data.files.includes(selectedFile)) {
            setSelectedFile(data.files[0]);
          }
        } else if (data.error) {
          setFeedback({ type: 'err', text: data.error });
        }
      })
      .catch(() => setFeedback({ type: 'err', text: 'Failed to load file list.' }))
      .finally(() => setFileLoading(false));
  }, [isOpen, adminToken, activeTab]);

  useEffect(() => {
    if (!isOpen || !adminToken || activeTab !== 'files' || !selectedFile) return;
    setFileLoading(true);
    fetch(`/api/admin/file?path=${encodeURIComponent(selectedFile)}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => res.json())
      .then((data: { content?: string; error?: string }) => {
        if (typeof data.content === 'string') {
          setFileContent(data.content);
        } else if (data.error) {
          setFeedback({ type: 'err', text: data.error });
        }
      })
      .catch(() => setFeedback({ type: 'err', text: 'Failed to read file.' }))
      .finally(() => setFileLoading(false));
  }, [isOpen, adminToken, activeTab, selectedFile]);

  if (!isOpen) return null;

  const clearEditing = () => {
    setEditingId(null);
    setEditingSource(null);
  };

  const cmsRequest = async (
    method: 'POST' | 'PUT' | 'DELETE',
    kind: string,
    id?: string,
    body?: Record<string, unknown>
  ) => {
    if (!adminToken) throw new Error('Admin token required.');
    const url = id ? `/api/admin/cms/${kind}/${encodeURIComponent(id)}` : `/api/admin/cms/${kind}`;
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Admin save failed.');
    }
    await onRefreshCms();
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setFeedback(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAppleSignIn = async () => {
    setAuthBusy(true);
    setFeedback(null);
    try {
      await signInWithPopup(auth, appleProvider);
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailPasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = authEmail.trim();
    const password = authPassword;
    if (!email || !password) return;

    setAuthBusy(true);
    setFeedback(null);
    try {
      if (authMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (authName.trim()) {
          await updateProfile(cred.user, { displayName: authName.trim() });
        }
        await sendEmailVerification(cred.user);
        setFeedback({
          type: 'ok',
          text: 'Account created! A verification link was sent to your email so you can publish content.',
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setAuthPassword('');
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    const email = authEmail.trim();
    if (!email) {
      setFeedback({
        type: 'err',
        text: 'Enter your email address above first to receive a password reset link.',
      });
      return;
    }
    setAuthBusy(true);
    setFeedback(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setFeedback({
        type: 'ok',
        text: `Password reset email sent to ${email}.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setAuthBusy(true);
    try {
      await sendEmailVerification(user);
      setFeedback({
        type: 'ok',
        text: 'Verification email sent. Check your inbox and click Refresh.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setAuthBusy(true);
    try {
      await user.reload();
      await user.getIdToken(true);
      setFeedback({
        type: user.emailVerified ? 'ok' : 'err',
        text: user.emailVerified
          ? 'Email verified! You can now publish content.'
          : 'Email is not verified yet. Please click the link in your inbox first.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: formatAuthError(err) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      if (user) await signOut(auth);
      onSetAdminToken(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleApkFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    const sizeLabel =
      Number(sizeMb) >= 0.1
        ? `${sizeMb} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    setAppFileName(file.name);
    setAppSize(sizeLabel);
    if (!appName.trim()) {
      const cleanName = file.name.replace(/\.apk$/i, '').replace(/[-_]+/g, ' ');
      setAppName(cleanName);
    }
    const blobUrl = URL.createObjectURL(file);
    setPendingBlobUrl(blobUrl);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasWriteAccess) return;
    setFeedback(null);

    const title = postTitle.trim();
    const summary = postSummary.trim();
    const content = postContent.trim();
    const readTime = postReadTime.trim() || '4 min read';
    const imageUrl = postImageUrl.trim();

    if (title.length < 3 || summary.length < 10 || content.length < 20) {
      setFeedback({
        type: 'err',
        text: 'Please provide a title (3+ chars), summary (10+ chars), and article content (20+ chars).',
      });
      return;
    }

    setSubmitBusy(true);
    try {
      if (adminToken && (!editingId || editingSource === 'cms')) {
        await cmsRequest(editingId ? 'PUT' : 'POST', 'posts', editingId || undefined, {
          title,
          category: postCategory,
          summary,
          content,
          readTime,
          imageUrl,
          authorName: user?.displayName || 'Refat',
        });
      } else if (user) {
        const id = editingId || generateSafeId('post');
        const payload: Record<string, unknown> = {
          title: title.slice(0, 160),
          category: postCategory,
          summary: summary.slice(0, 500),
          content: content.slice(0, 20000),
          readTime: readTime.slice(0, 32),
          isPublished: true,
          updatedAt: serverTimestamp(),
        };
        if (imageUrl) payload.imageUrl = imageUrl.slice(0, 500);

        if (editingId) {
          await updateDoc(doc(db, 'posts', id), payload);
        } else {
          await setDoc(doc(collection(db, 'posts'), id), {
            ...payload,
            authorId: user.uid,
            authorName: (user.displayName || user.email || 'Refat').slice(0, 100),
            createdAt: serverTimestamp(),
          });
        }
      }

      setPostTitle('');
      setPostSummary('');
      setPostContent('');
      setPostImageUrl('');
      clearEditing();
      setFeedback({
        type: 'ok',
        text: editingId ? 'Article updated.' : 'Article published to Posts.',
      });
    } catch (err) {
      if (adminToken) {
        setFeedback({
          type: 'err',
          text: err instanceof Error ? err.message : 'Failed to save post.',
        });
      } else {
        try {
          handleFirestoreError(err, OperationType.WRITE, 'posts');
        } catch (wrapped) {
          setFeedback({
            type: 'err',
            text: wrapped instanceof Error ? wrapped.message : 'Failed to publish post.',
          });
        }
      }
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleSaveFormula = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasWriteAccess) return;
    setFeedback(null);

    const title = formulaTitle.trim();
    const latex = formulaLatex.trim();
    const explanation = formulaExplanation.trim();
    const variables = formulaVariables.trim();

    if (title.length < 2 || latex.length < 1 || explanation.length < 10) {
      setFeedback({
        type: 'err',
        text: 'Please fill title (2+ chars), LaTeX expression, and explanation (10+ chars).',
      });
      return;
    }

    setSubmitBusy(true);
    try {
      if (adminToken && (!editingId || editingSource === 'cms')) {
        await cmsRequest(editingId ? 'PUT' : 'POST', 'formulas', editingId || undefined, {
          title,
          category: formulaCategory,
          latex,
          explanation,
          variables,
        });
      } else if (user) {
        const id = editingId || generateSafeId('formula');
        const payload: Record<string, unknown> = {
          title: title.slice(0, 140),
          category: formulaCategory,
          latex: latex.slice(0, 1000),
          explanation: explanation.slice(0, 2000),
          isPublished: true,
          updatedAt: serverTimestamp(),
        };
        if (variables) payload.variables = variables.slice(0, 600);
        if (editingId) {
          await updateDoc(doc(db, 'formulas', id), payload);
        } else {
          await setDoc(doc(collection(db, 'formulas'), id), {
            ...payload,
            authorId: user.uid,
            createdAt: serverTimestamp(),
          });
        }
      }

      setFormulaTitle('');
      setFormulaLatex('');
      setFormulaExplanation('');
      setFormulaVariables('');
      clearEditing();
      setFeedback({
        type: 'ok',
        text: editingId ? 'Formula updated.' : 'Formula added to the Vault.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save formula.',
      });
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleSaveApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasWriteAccess) return;
    setFeedback(null);

    const name = appName.trim();
    const version = appVersion.trim();
    const size = appSize.trim();
    const packageName = appPackage.trim();
    const description = appDesc.trim();
    let fileName = appFileName.trim();
    if (!fileName.toLowerCase().endsWith('.apk')) {
      fileName = `${fileName}.apk`;
    }

    if (
      name.length < 2 ||
      version.length < 1 ||
      size.length < 2 ||
      packageName.length < 3 ||
      description.length < 10
    ) {
      setFeedback({
        type: 'err',
        text: 'Please provide app name, version, file size, package name, and description (10+ chars).',
      });
      return;
    }

    setSubmitBusy(true);
    try {
      const id = editingId || generateSafeId('app');
      if (adminToken && (!editingId || editingSource === 'cms')) {
        await cmsRequest(editingId ? 'PUT' : 'POST', 'apps', editingId || undefined, {
          name,
          version,
          size,
          packageName,
          description,
          fileName,
          iconTheme: appTheme,
        });
      } else if (user) {
        const payload = {
          name: name.slice(0, 100),
          version: version.slice(0, 32),
          size: size.slice(0, 32),
          packageName: packageName.slice(0, 120),
          description: description.slice(0, 1000),
          fileName: fileName.slice(0, 120),
          iconTheme: appTheme,
          isPublished: true,
          updatedAt: serverTimestamp(),
        };
        if (editingId) {
          await updateDoc(doc(db, 'apps', id), payload);
        } else {
          await setDoc(doc(collection(db, 'apps'), id), {
            ...payload,
            authorId: user.uid,
            createdAt: serverTimestamp(),
          });
        }
      }

      if (pendingBlobUrl) {
        onRegisterLocalApkBlob(id, pendingBlobUrl);
      }

      setAppName('');
      setAppDesc('');
      setPendingBlobUrl(null);
      clearEditing();
      setFeedback({
        type: 'ok',
        text: editingId ? 'Android .APK entry updated.' : 'Android .APK entry published.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to publish APK.',
      });
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleSaveWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasWriteAccess) return;
    setFeedback(null);

    const title = siteTitle.trim();
    const url = siteUrl.trim();
    const category = siteCategory.trim();
    const description = siteDesc.trim();
    const techStack = siteStack.trim();

    if (
      title.length < 2 ||
      !/^https?:\/\/.+/.test(url) ||
      category.length < 2 ||
      description.length < 10
    ) {
      setFeedback({
        type: 'err',
        text: 'Please provide title, valid https:// URL, category, and description (10+ chars).',
      });
      return;
    }

    setSubmitBusy(true);
    try {
      if (adminToken && (!editingId || editingSource === 'cms')) {
        await cmsRequest(editingId ? 'PUT' : 'POST', 'websites', editingId || undefined, {
          title,
          url,
          category,
          description,
          techStack,
        });
      } else if (user) {
        const id = editingId || generateSafeId('web');
        const payload: Record<string, unknown> = {
          title: title.slice(0, 120),
          url: url.slice(0, 500),
          category: category.slice(0, 60),
          description: description.slice(0, 1000),
          isPublished: true,
          updatedAt: serverTimestamp(),
        };
        if (techStack) payload.techStack = techStack.slice(0, 200);
        if (editingId) {
          await updateDoc(doc(db, 'websites', id), payload);
        } else {
          await setDoc(doc(collection(db, 'websites'), id), {
            ...payload,
            authorId: user.uid,
            createdAt: serverTimestamp(),
          });
        }
      }

      setSiteTitle('');
      setSiteUrl('https://');
      setSiteDesc('');
      clearEditing();
      setFeedback({
        type: 'ok',
        text: editingId ? 'Website updated.' : 'Website added to Portfolio.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save website.',
      });
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFeedback(null);

    if (slideTitle.trim().length < 3 || slideSubtitle.trim().length < 10) {
      setFeedback({
        type: 'err',
        text: 'Please provide a slide title (3+ chars) and subtitle (10+ chars).',
      });
      return;
    }

    setSubmitBusy(true);
    try {
      await cmsRequest(editingId ? 'PUT' : 'POST', 'heroSlides', editingId || undefined, {
        topic: slideTopic,
        kicker: slideKicker,
        title: slideTitle,
        subtitle: slideSubtitle,
        equationPreview: slideEquation,
        imageUrl: slideImageUrl,
        accent: slideAccent,
        articleContent: slideArticleContent || slideSubtitle,
        ctaLabel: 'Explore Topic',
      });
      setSlideTitle('');
      setSlideSubtitle('');
      setSlideArticleContent('');
      clearEditing();
      setFeedback({
        type: 'ok',
        text: editingId ? 'Topic slide updated.' : 'New topic slide added to Slideshow.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save slide.',
      });
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleSaveIslamicResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFeedback(null);

    if (
      islamicTitle.trim().length < 2 ||
      islamicTranslation.trim().length < 5 ||
      islamicReference.trim().length < 2
    ) {
      setFeedback({
        type: 'err',
        text: 'Please provide title, translation/description, and reference.',
      });
      return;
    }

    setSubmitBusy(true);
    try {
      await cmsRequest(
        editingId ? 'PUT' : 'POST',
        'islamicResources',
        editingId || undefined,
        {
          title: islamicTitle,
          kind: islamicKind,
          arabic: islamicArabic,
          transliteration: islamicTranslit,
          translation: islamicTranslation,
          reference: islamicReference,
          notes: islamicNotes || islamicTranslation,
        }
      );
      setIslamicTitle('');
      setIslamicArabic('');
      setIslamicTranslit('');
      setIslamicTranslation('');
      setIslamicReference('');
      setIslamicNotes('');
      clearEditing();
      setFeedback({
        type: 'ok',
        text: editingId
          ? 'Islamic Corner entry updated.'
          : 'Islamic Corner entry published.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save entry.',
      });
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleSaveFile = async () => {
    if (!adminToken || !selectedFile) return;
    setSubmitBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/file', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ path: selectedFile, content: fileContent }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save file.');
      }
      setFeedback({ type: 'ok', text: `Saved ${selectedFile} successfully.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save file.',
      });
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleDeleteItem = async (
    col: 'posts' | 'formulas' | 'apps' | 'websites' | 'heroSlides' | 'islamicResources',
    id: string,
    isSeed?: boolean,
    authorId?: string
  ) => {
    try {
      if (adminToken && (isSeed || authorId === 'admin' || col === 'heroSlides' || col === 'islamicResources')) {
        await cmsRequest('DELETE', col, id);
      } else if (user && (col === 'posts' || col === 'formulas' || col === 'apps' || col === 'websites')) {
        await deleteDoc(doc(db, col, id));
      } else if (adminToken) {
        await cmsRequest('DELETE', col, id);
      }
      setFeedback({ type: 'ok', text: 'Item removed.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const startEditPost = (p: PostItem) => {
    setActiveTab('post');
    setEditingId(p.id);
    setEditingSource(!p.isSeed && user && p.authorId === user.uid && !adminToken ? 'firestore' : 'cms');
    setPostTitle(p.title);
    setPostCategory(p.category);
    setPostReadTime(p.readTime);
    setPostImageUrl(p.imageUrl || '');
    setPostSummary(p.summary);
    setPostContent(p.content);
  };

  const startEditFormula = (f: FormulaItem) => {
    setActiveTab('formula');
    setEditingId(f.id);
    setEditingSource(!f.isSeed && user && f.authorId === user.uid && !adminToken ? 'firestore' : 'cms');
    setFormulaTitle(f.title);
    setFormulaCategory(f.category);
    setFormulaLatex(f.latex);
    setFormulaExplanation(f.explanation);
    setFormulaVariables(f.variables || '');
  };

  const startEditWebsite = (w: WebsiteItem) => {
    setActiveTab('website');
    setEditingId(w.id);
    setEditingSource(!w.isSeed && user && w.authorId === user.uid && !adminToken ? 'firestore' : 'cms');
    setSiteTitle(w.title);
    setSiteUrl(w.url);
    setSiteCategory(w.category);
    setSiteStack(w.techStack || '');
    setSiteDesc(w.description);
  };

  const startEditSlide = (s: HeroSlide) => {
    setActiveTab('slide');
    setEditingId(s.id);
    setEditingSource('cms');
    setSlideTopic(s.topic);
    setSlideKicker(s.kicker);
    setSlideTitle(s.title);
    setSlideSubtitle(s.subtitle);
    setSlideEquation(s.equationPreview);
    setSlideImageUrl(s.imageUrl);
    setSlideAccent(s.accent);
    setSlideArticleContent(s.articleContent || s.subtitle);
  };

  const startEditIslamic = (r: IslamicResource) => {
    setActiveTab('islamic');
    setEditingId(r.id);
    setEditingSource('cms');
    setIslamicKind(r.kind);
    setIslamicTitle(r.title);
    setIslamicArabic(r.arabic || '');
    setIslamicTranslit(r.transliteration || '');
    setIslamicTranslation(r.translation);
    setIslamicReference(r.reference);
    setIslamicNotes(r.notes);
  };

  const manageablePosts = adminToken
    ? posts
    : posts.filter((p) => !p.isSeed && user && p.authorId === user.uid);
  const manageableFormulas = adminToken
    ? formulas
    : formulas.filter((f) => !f.isSeed && user && f.authorId === user.uid);
  const manageableApps = adminToken
    ? apps
    : apps.filter((a) => !a.isSeed && user && a.authorId === user.uid);
  const manageableWebsites = adminToken
    ? websites
    : websites.filter((w) => !w.isSeed && user && w.authorId === user.uid);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'post', label: 'Posts', icon: FileCode2 },
    { id: 'formula', label: 'Formulas', icon: Sigma },
    { id: 'app', label: '.APK Apps', icon: Smartphone },
    { id: 'website', label: 'Websites', icon: Globe },
    ...(adminToken
      ? [
          { id: 'slide' as const, label: 'Slides', icon: Layers },
          { id: 'islamic' as const, label: 'Islamic', icon: Moon },
          { id: 'files' as const, label: 'Edit Files', icon: FolderCode },
        ]
      : []),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin and Upload Dashboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B111C] shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0B111C]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-white">
                Admin / Upload Dashboard
              </h2>
              {adminToken && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Unlocked
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Publish, edit, and manage posts, formulas, slides, Islamic resources, .APK builds, and site files
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Authentication Panel */}
          <div className="rounded-xl border border-white/10 bg-[#0F1727] p-5">
            {adminToken ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Full Administrator Session Active
                    </p>
                    <p className="text-xs text-slate-400">
                      Unlocked to edit site files, manage all slides &amp; sections, and add new content.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Lock Admin</span>
                </button>
              </div>
            ) : user ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-full border border-emerald-400/40 object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600/30 text-sm font-bold text-blue-200">
                        {(user.displayName || user.email || 'R')[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {user.displayName || 'Signed-in Creator'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {user.email || 'Apple Private Relay'} ·{' '}
                        <span className={user.emailVerified ? 'text-emerald-300' : 'text-amber-300'}>
                          {user.emailVerified ? 'Verified' : 'Pending verification'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onOpenPasscodeModal}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>Admin Password</span>
                    </button>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleSignOut}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>

                {!user.emailVerified && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-200">
                    <span>Verify your email before publishing to Firestore.</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleResendVerification}
                        className="rounded-md bg-amber-500/20 px-2.5 py-1 font-medium hover:bg-amber-500/30 cursor-pointer"
                      >
                        Resend Email
                      </button>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleRefreshVerification}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-400/30 px-2.5 py-1 font-medium hover:bg-amber-500/20 cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Sign in to Publish Content
                    </p>
                    <p className="text-xs text-slate-400">
                      Use Google, Apple ID, Email &amp; Password, or Admin Password unlock.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 rounded-lg bg-slate-950/70 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setAuthMode('signin')}
                        className={`rounded-md px-3 py-1 font-medium cursor-pointer ${
                          authMode === 'signin' ? 'bg-blue-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode('signup')}
                        className={`rounded-md px-3 py-1 font-medium cursor-pointer ${
                          authMode === 'signup' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        Create Account
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignIn}
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleAppleSignIn}
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-900 transition-colors cursor-pointer"
                  >
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    <span>Continue with Apple ID</span>
                  </button>
                </div>

                <form onSubmit={handleEmailPasswordAuth} className="space-y-3 border-t border-white/10 pt-4">
                  <div className={`grid gap-3 ${authMode === 'signup' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                    {authMode === 'signup' && (
                      <input
                        type="text"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Display name"
                        className="rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                      />
                    )}
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="Email address"
                        className="w-full rounded-xl border border-white/10 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Password (6+ chars)"
                        className="w-full rounded-xl border border-white/10 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      className="text-xs text-slate-400 hover:text-blue-300 transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-emerald-500 disabled:opacity-50 cursor-pointer"
                    >
                      {authBusy
                        ? 'Please wait...'
                        : authMode === 'signup'
                          ? 'Create Account'
                          : 'Sign In with Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
                feedback.type === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="break-words">{feedback.text}</span>
            </div>
          )}

          {/* Tab Selector */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#070B12] p-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFeedback(null);
                    clearEditing();
                  }}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {editingId && activeTab !== 'files' && (
            <div className="flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-950/20 px-4 py-2.5 text-xs text-blue-200">
              <span>Editing item: <strong className="font-mono">{editingId}</strong></span>
              <button
                type="button"
                onClick={clearEditing}
                className="text-slate-300 hover:text-white underline cursor-pointer"
              >
                Cancel Edit
              </button>
            </div>
          )}

          {/* Tab: Posts */}
          {activeTab === 'post' && (
            <form onSubmit={handleSavePost} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Article Title
                  </label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g., Deriving Kepler's Third Law"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Category
                    </label>
                    <select
                      value={postCategory}
                      onChange={(e) => setPostCategory(e.target.value as PostCategory)}
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                    >
                      <option value="Physics">Physics</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Programming">Programming</option>
                      <option value="Science">Science</option>
                      <option value="Islamic">Islamic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Read Time
                    </label>
                    <input
                      type="text"
                      value={postReadTime}
                      onChange={(e) => setPostReadTime(e.target.value)}
                      placeholder="5 min read"
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Cover Image Path or URL (Optional)
                </label>
                <input
                  type="text"
                  value={postImageUrl}
                  onChange={(e) => setPostImageUrl(e.target.value)}
                  placeholder="/src/assets/images/post_spacetime_physics_1795770666157.jpg"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Summary Excerpt
                </label>
                <input
                  type="text"
                  required
                  value={postSummary}
                  onChange={(e) => setPostSummary(e.target.value)}
                  placeholder="Brief 1–2 sentence overview shown on the post card..."
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Article Body (supports $inline math$, $$display math$$, and ```python code```)
                </label>
                <textarea
                  rows={5}
                  required
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Write your article here..."
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!hasWriteAccess || submitBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-45 cursor-pointer"
              >
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {submitBusy
                    ? 'Saving...'
                    : editingId
                      ? 'Save Post Changes'
                      : 'Publish Article'}
                </span>
              </button>
            </form>
          )}

          {/* Tab: Formulas */}
          {activeTab === 'formula' && (
            <form onSubmit={handleSaveFormula} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Formula Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formulaTitle}
                    onChange={(e) => setFormulaTitle(e.target.value)}
                    placeholder="e.g., Bayes' Theorem"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={formulaCategory}
                    onChange={(e) =>
                      setFormulaCategory(e.target.value as FormulaCategory)
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Geometry">Geometry</option>
                    <option value="Algebra">Algebra</option>
                    <option value="Calculus">Calculus</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  LaTeX Expression
                </label>
                <input
                  type="text"
                  required
                  value={formulaLatex}
                  onChange={(e) => setFormulaLatex(e.target.value)}
                  placeholder="P(A|B) = \frac{P(B|A)P(A)}{P(B)}"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-emerald-300 focus:border-emerald-400 focus:outline-none"
                />
                <div className="mt-2 rounded-xl border border-white/10 bg-[#05080F] p-3 text-center">
                  <span className="block text-[11px] text-slate-500 mb-1">Live KaTeX Preview</span>
                  <KatexFormula latex={formulaLatex || '\\text{...}'} displayMode />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Explanation
                </label>
                <textarea
                  rows={3}
                  required
                  value={formulaExplanation}
                  onChange={(e) => setFormulaExplanation(e.target.value)}
                  placeholder="Explain what this formula models and when to use it..."
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Variable Definitions (Optional)
                </label>
                <input
                  type="text"
                  value={formulaVariables}
                  onChange={(e) => setFormulaVariables(e.target.value)}
                  placeholder="e.g., E: Energy (J) · m: Mass (kg)"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!hasWriteAccess || submitBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-45 cursor-pointer"
              >
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {submitBusy
                    ? 'Saving...'
                    : editingId
                      ? 'Save Formula Changes'
                      : 'Publish Formula'}
                </span>
              </button>
            </form>
          )}

          {/* Tab: Apps (.APK) */}
          {activeTab === 'app' && (
            <form onSubmit={handleSaveApp} className="space-y-4">
              <div className="rounded-xl border border-dashed border-blue-500/40 bg-blue-950/15 p-4">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 text-center">
                  <Upload className="h-6 w-6 text-blue-400" />
                  <span className="text-sm font-medium text-white">
                    Select your Android .APK file
                  </span>
                  <span className="text-xs text-slate-400">
                    Auto-fills filename &amp; exact size and binds the file for instant .APK / .ZIP download
                  </span>
                  <input
                    type="file"
                    accept=".apk,application/vnd.android.package-archive"
                    onChange={handleApkFileSelect}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    App Name
                  </label>
                  <input
                    type="text"
                    required
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="e.g., My Android App"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Version
                    </label>
                    <input
                      type="text"
                      required
                      value={appVersion}
                      onChange={(e) => setAppVersion(e.target.value)}
                      placeholder="v1.0.0"
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      File Size
                    </label>
                    <input
                      type="text"
                      required
                      value={appSize}
                      onChange={(e) => setAppSize(e.target.value)}
                      placeholder="8.4 MB"
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Android Package Name
                  </label>
                  <input
                    type="text"
                    required
                    value={appPackage}
                    onChange={(e) => setAppPackage(e.target.value)}
                    placeholder="com.refat.myapp"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Accent Theme
                  </label>
                  <select
                    value={appTheme}
                    onChange={(e) => setAppTheme(e.target.value as ApkIconTheme)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  >
                    <option value="blue">Sapphire Blue</option>
                    <option value="emerald">Emerald</option>
                    <option value="indigo">Indigo</option>
                    <option value="teal">Teal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  APK Filename
                </label>
                <input
                  type="text"
                  required
                  value={appFileName}
                  onChange={(e) => setAppFileName(e.target.value)}
                  placeholder="MyApp-v1.0.0.apk"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={appDesc}
                  onChange={(e) => setAppDesc(e.target.value)}
                  placeholder="Describe what your Android app does..."
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!hasWriteAccess || submitBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-45 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{submitBusy ? 'Publishing...' : 'Publish .APK Release'}</span>
              </button>
            </form>
          )}

          {/* Tab: Websites */}
          {activeTab === 'website' && (
            <form onSubmit={handleSaveWebsite} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                    placeholder="e.g., Linear Algebra Visualizer"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Live External URL
                  </label>
                  <input
                    type="url"
                    required
                    value={siteUrl}
                    onChange={(e) => setSiteUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    value={siteCategory}
                    onChange={(e) => setSiteCategory(e.target.value)}
                    placeholder="Mathematics Tool"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Tech Stack
                  </label>
                  <input
                    type="text"
                    value={siteStack}
                    onChange={(e) => setSiteStack(e.target.value)}
                    placeholder="React · TypeScript · WebGL"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={siteDesc}
                  onChange={(e) => setSiteDesc(e.target.value)}
                  placeholder="Describe the live project..."
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!hasWriteAccess || submitBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-45 cursor-pointer"
              >
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {submitBusy
                    ? 'Saving...'
                    : editingId
                      ? 'Save Website Changes'
                      : 'Add Website'}
                </span>
              </button>
            </form>
          )}

          {/* Tab: Topic Slides (Admin Only) */}
          {activeTab === 'slide' && adminToken && (
            <form onSubmit={handleSaveSlide} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Topic
                  </label>
                  <select
                    value={slideTopic}
                    onChange={(e) => setSlideTopic(e.target.value as HeroTopic)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Islamic Corner">Islamic Corner</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Programming">Programming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Accent Color
                  </label>
                  <select
                    value={slideAccent}
                    onChange={(e) =>
                      setSlideAccent(e.target.value as 'blue' | 'emerald')
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  >
                    <option value="blue">Sapphire Blue</option>
                    <option value="emerald">Emerald Green</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Equation Preview (LaTeX)
                  </label>
                  <input
                    type="text"
                    value={slideEquation}
                    onChange={(e) => setSlideEquation(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 font-mono text-xs text-emerald-300 focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Slide Title
                  </label>
                  <input
                    type="text"
                    required
                    value={slideTitle}
                    onChange={(e) => setSlideTitle(e.target.value)}
                    placeholder="e.g., Special Relativity & Time Dilation"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Kicker Label
                  </label>
                  <input
                    type="text"
                    value={slideKicker}
                    onChange={(e) => setSlideKicker(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Image Path or URL
                </label>
                <input
                  type="text"
                  value={slideImageUrl}
                  onChange={(e) => setSlideImageUrl(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Slide Subtitle
                </label>
                <input
                  type="text"
                  required
                  value={slideSubtitle}
                  onChange={(e) => setSlideSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Full Modal Article Content
                </label>
                <textarea
                  rows={4}
                  value={slideArticleContent}
                  onChange={(e) => setSlideArticleContent(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-45 cursor-pointer"
              >
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {submitBusy
                    ? 'Saving...'
                    : editingId
                      ? 'Save Slide Changes'
                      : 'Add Slide'}
                </span>
              </button>
            </form>
          )}

          {/* Tab: Islamic Corner Entries (Admin Only) */}
          {activeTab === 'islamic' && adminToken && (
            <form onSubmit={handleSaveIslamicResource} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={islamicTitle}
                    onChange={(e) => setIslamicTitle(e.target.value)}
                    placeholder="e.g., Dua Before Seeking Knowledge"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Kind
                    </label>
                    <select
                      value={islamicKind}
                      onChange={(e) =>
                        setIslamicKind(e.target.value as IslamicResource['kind'])
                      }
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    >
                      <option value="Supplication (Dua)">Supplication (Dua)</option>
                      <option value="Quranic Reflection">Quranic Reflection</option>
                      <option value="Golden Age Pioneer">Golden Age Pioneer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Reference
                    </label>
                    <input
                      type="text"
                      required
                      value={islamicReference}
                      onChange={(e) => setIslamicReference(e.target.value)}
                      placeholder="Surah / Book"
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Arabic Text (Optional)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={islamicArabic}
                    onChange={(e) => setIslamicArabic(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-emerald-200 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Transliteration (Optional)
                  </label>
                  <input
                    type="text"
                    value={islamicTranslit}
                    onChange={(e) => setIslamicTranslit(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Translation / Summary
                </label>
                <textarea
                  rows={2}
                  required
                  value={islamicTranslation}
                  onChange={(e) => setIslamicTranslation(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Reflection Notes
                </label>
                <input
                  type="text"
                  value={islamicNotes}
                  onChange={(e) => setIslamicNotes(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-45 cursor-pointer"
              >
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {submitBusy
                    ? 'Saving...'
                    : editingId
                      ? 'Save Islamic Entry'
                      : 'Add Islamic Entry'}
                </span>
              </button>
            </form>
          )}

          {/* Tab: Safe File Editor (Admin Only) */}
          {activeTab === 'files' && adminToken && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[220px]">
                  <label
                    htmlFor="admin-file-select"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Select Editable Site File
                  </label>
                  <select
                    id="admin-file-select"
                    value={selectedFile}
                    onChange={(e) => setSelectedFile(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-emerald-300 focus:border-emerald-400 focus:outline-none"
                  >
                    {editableFiles.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  disabled={submitBusy || fileLoading || !selectedFile}
                  onClick={handleSaveFile}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:from-emerald-500 hover:to-blue-500 disabled:opacity-45 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>{submitBusy ? 'Saving...' : 'Save File'}</span>
                </button>
              </div>

              <textarea
                rows={16}
                value={fileLoading ? 'Loading file...' : fileContent}
                disabled={fileLoading}
                onChange={(e) => setFileContent(e.target.value)}
                spellCheck={false}
                className="w-full rounded-xl border border-white/15 bg-[#05080F] p-4 font-mono text-xs leading-relaxed text-slate-200 focus:border-emerald-400 focus:outline-none"
              />
            </div>
          )}

          {/* Manage Existing Items */}
          {hasWriteAccess && activeTab !== 'files' && (
            <div className="border-t border-white/10 pt-5">
              <h3 className="font-display text-sm font-semibold text-slate-200">
                {adminToken ? 'Manage All Site Content (Edit or Remove)' : 'Your Published Items'}
              </h3>
              <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                {manageablePosts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs"
                  >
                    <span className="truncate text-slate-200">
                      Post · {p.title}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditPost(p)}
                        className="text-slate-400 hover:text-blue-300 cursor-pointer"
                        aria-label={`Edit ${p.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem('posts', p.id, p.isSeed, p.authorId)}
                        className="text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label={`Delete ${p.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {manageableFormulas.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs"
                  >
                    <span className="truncate text-slate-200">
                      Formula · {f.title}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditFormula(f)}
                        className="text-slate-400 hover:text-blue-300 cursor-pointer"
                        aria-label={`Edit ${f.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem('formulas', f.id, f.isSeed, f.authorId)}
                        className="text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label={`Delete ${f.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {manageableApps.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs"
                  >
                    <span className="truncate text-slate-200">
                      APK · {a.name} ({a.version})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem('apps', a.id, a.isSeed, a.authorId)}
                      className="text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                      aria-label={`Delete ${a.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {manageableWebsites.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs"
                  >
                    <span className="truncate text-slate-200">
                      Website · {w.title}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditWebsite(w)}
                        className="text-slate-400 hover:text-blue-300 cursor-pointer"
                        aria-label={`Edit ${w.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem('websites', w.id, w.isSeed, w.authorId)}
                        className="text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label={`Delete ${w.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {adminToken &&
                  slides.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs"
                    >
                      <span className="truncate text-slate-200">
                        Slide ({s.topic}) · {s.title}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditSlide(s)}
                          className="text-slate-400 hover:text-blue-300 cursor-pointer"
                          aria-label={`Edit ${s.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('heroSlides', s.id, s.isSeed)}
                          className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          aria-label={`Delete ${s.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                {adminToken &&
                  islamicResources.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs"
                    >
                      <span className="truncate text-slate-200">
                        Islamic · {r.title}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditIslamic(r)}
                          className="text-slate-400 hover:text-blue-300 cursor-pointer"
                          aria-label={`Edit ${r.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('islamicResources', r.id, r.isSeed)}
                          className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          aria-label={`Delete ${r.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminModal;
