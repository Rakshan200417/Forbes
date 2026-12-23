"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Eye,
  Save,
  Send,
  Bold,
  Italic,
  Underline,
  Link2,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo,
  Redo,
  Image as ImageIcon,
  X,
  Trash2,
  Clock,
  Sparkles,
  Share2,
  Bookmark,
  Edit,
  Plus,
  Scissors,
  Clipboard,
  ChevronUp,
  ChevronDown,
  CheckCircle,
} from "lucide-react";
import { TAXONOMY } from "@/config/taxonomy";
import { HOMEPAGE_PLACEMENTS } from "@/config/homepageConfig";
import { uploadCompressedImage } from "@/lib/imageUpload";

export interface ArticleData {
  id?: number;
  writer_email?: string;
  writer_name?: string;
  title: string;
  slug?: string;
  deck: string;
  content: string;
  category: string;
  subcategories: string[];
  tags: string[];
  read_time: string;
  status: "draft" | "pending" | "published" | "rejected" | "trash";
  rejection_reason?: string;
  card_summary?: string;
  focus_keyword?: string;
  meta_description?: string;
  image?: string;
  image_caption?: string;
  image_credit?: string;
  pending_images?: Array<{
    url: string;
    filename: string;
    caption: string;
    credit: string;
    seo_keywords: string;
  }>;
  homepage_placement?: string;
  is_sponsored?: boolean;
  views?: number;
  created_at?: string;
  updated_at?: string;
}

interface WriterEditorProps {
  initialArticle?: ArticleData | null;
  userEmail: string;
  userName: string;
  isAdminMode?: boolean;
  onCancel: () => void;
  onSaveSuccess: (
    saved: ArticleData,
    action: "draft" | "pending" | "published" | "rejected" | "trash"
  ) => void;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 160);
}

function estimateReadTime(html: string): string {
  const plain = html.replace(/<[^>]*>/g, " ").trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function countWords(html: string): number {
  const plain = html.replace(/<[^>]*>/g, " ").trim();
  return plain ? plain.split(/\s+/).length : 0;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildFigureHtml(
  url: string,
  altText: string,
  caption: string,
  credit: string
): string {
  const safeUrl = escapeHtmlAttr(url.trim());
  const safeAlt = escapeHtmlAttr(altText.trim() || "Article image");
  const safeCaption = caption.trim();
  const safeCredit = credit.trim();
  const hasCaption = Boolean(safeCaption || safeCredit);

  return `
<figure class="relative my-6 mx-auto w-full clear-both select-none" contenteditable="false" draggable="true" data-figure="true" data-keywords="${safeAlt}">
  <img src="${safeUrl}" alt="${safeAlt}" class="w-full object-cover mx-auto cursor-grab hover:opacity-95 transition-opacity rounded-none shadow-sm" draggable="true" />
  ${
    hasCaption
      ? `<figcaption class="text-sm flex justify-between items-start gap-3 text-[#555555] mt-2 font-normal not-italic px-0.5">
    <span class="caption-text text-left font-normal not-italic">${escapeHtmlAttr(safeCaption)}</span>
    ${
      safeCredit
        ? `<span class="credit-text text-right not-italic text-[#737373] text-[0.82em] uppercase tracking-[0.04em] shrink-0">(${escapeHtmlAttr(safeCredit)})</span>`
        : ""
    }
  </figcaption>`
      : ""
  }
</figure>
<p><br></p>`;
}

export default function WriterEditor({
  initialArticle,
  userEmail,
  userName,
  isAdminMode = false,
  onCancel,
  onSaveSuccess,
}: WriterEditorProps) {
  const [sidebarTab, setSidebarTab] = useState<"details" | "seo">("details");

  const [title, setTitle] = useState(initialArticle?.title || "");
  const [writerName, setWriterName] = useState(
    initialArticle?.writer_name || userName
  );
  const [slug, setSlug] = useState(initialArticle?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialArticle?.slug));
  const [deck, setDeck] = useState(initialArticle?.deck || "");
  const [content, setContent] = useState(initialArticle?.content || "");
  const [category, setCategory] = useState(
    initialArticle?.category || TAXONOMY[0]?.name || "Business"
  );
  const [subcategories, setSubcategories] = useState<string[]>(
    initialArticle?.subcategories || []
  );
  const [tagsInput, setTagsInput] = useState(
    (initialArticle?.tags || []).join(", ")
  );
  const [readTime, setReadTime] = useState(
    initialArticle?.read_time || "1 min read"
  );
  const [isSponsored, setIsSponsored] = useState(
    Boolean(initialArticle?.is_sponsored)
  );
  const [image, setImage] = useState(initialArticle?.image || "");
  const [imageCaption, setImageCaption] = useState(
    initialArticle?.image_caption || ""
  );
  const [imageCredit, setImageCredit] = useState(
    initialArticle?.image_credit || ""
  );
  const [cardSummary, setCardSummary] = useState(
    initialArticle?.card_summary || ""
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialArticle?.focus_keyword || ""
  );
  const [metaDescription, setMetaDescription] = useState(
    initialArticle?.meta_description || ""
  );
  const [homepagePlacement, setHomepagePlacement] = useState(
    initialArticle?.homepage_placement || "None"
  );
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingModalImg, setUploadingModalImg] = useState(false);
  const [uploadingFeaturedImg, setUploadingFeaturedImg] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Active formatting toolbar highlights
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

  // Florida 24-Style Inline Image Modal State
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState("");
  const [modalImageFilename, setModalImageFilename] = useState("");
  const [modalImageCaption, setModalImageCaption] = useState("");
  const [modalImageCredit, setModalImageCredit] = useState("");
  const [modalImageKeywords, setModalImageKeywords] = useState<string[]>([]);
  const [modalImageKeywordInput, setModalImageKeywordInput] = useState("");
  const [pendingImages, setPendingImages] = useState<
    Array<{
      url: string;
      filename: string;
      caption: string;
      credit: string;
      seo_keywords: string;
    }>
  >([]);

  // Floating Image Toolbar, Resize Overlay, Cut/Paste, Context Menu, Drag-and-Drop
  const [selectedImageNode, setSelectedImageNode] =
    useState<HTMLImageElement | null>(null);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });
  const [imageRect, setImageRect] = useState({
    top: 0,
    left: 0,
    width: 0,
    height: 0,
  });
  const [imageRenderTick, setImageRenderTick] = useState(0);
  const [cutImageElementHtml, setCutImageElementHtml] = useState<string | null>(
    null
  );
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastCaretRangeRef = useRef<Range | null>(null);
  const draggedFigureRef = useRef<HTMLElement | null>(null);
  const dropTargetBlockRef = useRef<{
    element: HTMLElement;
    position: "before" | "after";
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const captureCaretRange = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (editorRef.current.contains(range.startContainer)) {
      lastCaretRangeRef.current = range.cloneRange();
    }
  }, []);

  // Initialize editor HTML on mount / article switch.
  // Automatically embed Topline/Featured Image as an editable, draggable <figure>
  // right at the top when opening a story that has a lead image not yet inside body HTML.
  useEffect(() => {
    if (editorRef.current) {
      let initialHtml = initialArticle?.content || "";
      const hasInlineImg = /<img\b/i.test(initialHtml);
      if (initialArticle?.image && !hasInlineImg) {
        const fig = buildFigureHtml(
          initialArticle.image,
          initialArticle.title || "Article image",
          initialArticle.image_caption || "",
          initialArticle.image_credit || ""
        );
        initialHtml = `${fig}${initialHtml}`;
      }
      editorRef.current.innerHTML = initialHtml;
      setContent(initialHtml);
      setReadTime(initialArticle?.read_time || estimateReadTime(initialHtml));
    }
    setSelectedImageNode(null);
  }, [
    initialArticle?.id,
    initialArticle?.content,
    initialArticle?.image,
    initialArticle?.image_caption,
    initialArticle?.image_credit,
    initialArticle?.title,
    initialArticle?.read_time,
  ]);

  // Auto-slug from title until manually edited
  useEffect(() => {
    if (!slugTouched) {
      setSlug(slugify(title));
    }
  }, [title, slugTouched]);

  // Lock page scrollbar when Preview modal is open so there is strictly ONE scrollbar
  useEffect(() => {
    if (!showPreview) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [showPreview]);

  // Track active rich-text formatting states on selection change
  const syncActiveFormats = useCallback(() => {
    try {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
      if (!editorRef.current.contains(sel.anchorNode)) return;

      const anchorEl =
        sel.anchorNode instanceof HTMLElement
          ? sel.anchorNode
          : sel.anchorNode?.parentElement;

      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
        left: document.queryCommandState("justifyLeft"),
        center: document.queryCommandState("justifyCenter"),
        right: document.queryCommandState("justifyRight"),
        h2: Boolean(anchorEl?.closest("h2")),
        h3: Boolean(anchorEl?.closest("h3")),
        blockquote: Boolean(anchorEl?.closest("blockquote")),
      });
    } catch {
      // Ignore queryCommandState errors on detached nodes
    }
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", syncActiveFormats);
    return () =>
      document.removeEventListener("selectionchange", syncActiveFormats);
  }, [syncActiveFormats]);

  // Keep floating image toolbar & resize overlay aligned via ResizeObserver + scroll + resize
  useEffect(() => {
    let ro: ResizeObserver | null = null;
    const updateRects = () => {
      const wrapper = canvasWrapperRef.current;
      if (!wrapper || !selectedImageNode || !selectedImageNode.isConnected) {
        return;
      }
      const wrapperRect = wrapper.getBoundingClientRect();
      const imgRect = selectedImageNode.getBoundingClientRect();
      const toolbarWidth = Math.min(540, Math.max(300, wrapperRect.width));
      const centeredLeft =
        imgRect.left - wrapperRect.left + imgRect.width / 2 - toolbarWidth / 2;

      setToolbarPosition({
        top: Math.max(-56, imgRect.top - wrapperRect.top - 52),
        left: Math.max(
          0,
          Math.min(wrapperRect.width - toolbarWidth, centeredLeft)
        ),
      });
      setImageRect({
        top: imgRect.top - wrapperRect.top,
        left: imgRect.left - wrapperRect.left,
        width: imgRect.width,
        height: imgRect.height,
      });
    };

    if (selectedImageNode) {
      updateRects();
      ro = new ResizeObserver(updateRects);
      ro.observe(selectedImageNode);
      if (canvasWrapperRef.current) ro.observe(canvasWrapperRef.current);
      window.addEventListener("scroll", updateRects, true);
      window.addEventListener("resize", updateRects);
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("scroll", updateRects, true);
      window.removeEventListener("resize", updateRects);
    };
  }, [selectedImageNode, imageRenderTick]);

  // Close right-click context menu on outside click
  useEffect(() => {
    if (!contextMenu) return;
    const closeMenu = () => setContextMenu(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, [contextMenu]);

  // Keyboard shortcuts for Cut/Paste image (Ctrl/Cmd+X / Ctrl/Cmd+V)
  const syncEditorContent = useCallback(() => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    setContent(html);
    setReadTime(estimateReadTime(html));
    syncActiveFormats();
  }, [syncActiveFormats]);

  const handleCutSelectedImage = useCallback(() => {
    if (!selectedImageNode || !editorRef.current) return;
    const target = (selectedImageNode.closest("figure") ||
      selectedImageNode) as HTMLElement;
    setCutImageElementHtml(target.outerHTML);
    target.remove();
    setSelectedImageNode(null);
    setContextMenu(null);
    syncEditorContent();
    setImageRenderTick((t) => t + 1);
    showToast("Image cut — click any paragraph gap and click Paste Here.");
  }, [selectedImageNode, showToast, syncEditorContent]);

  const handlePasteCutImage = useCallback(() => {
    if (!cutImageElementHtml || !editorRef.current) return;
    const editor = editorRef.current;

    // Prefer live selection if still inside editor, otherwise fall back to last captured caret
    const liveSel = window.getSelection();
    let activeRange: Range | null = null;
    if (
      liveSel &&
      liveSel.rangeCount > 0 &&
      editor.contains(liveSel.getRangeAt(0).startContainer)
    ) {
      activeRange = liveSel.getRangeAt(0).cloneRange();
    } else if (
      lastCaretRangeRef.current &&
      editor.contains(lastCaretRangeRef.current.startContainer)
    ) {
      activeRange = lastCaretRangeRef.current.cloneRange();
    }

    let inserted = false;
    if (activeRange) {
      let node: Node | null = activeRange.startContainer;
      let block: HTMLElement | null =
        node instanceof HTMLElement ? node : node?.parentElement || null;
      while (block && block.parentElement !== editor && block !== editor) {
        block = block.parentElement;
      }

      if (block && block !== editor && block.parentElement === editor) {
        block.insertAdjacentHTML("afterend", cutImageElementHtml);
        inserted = true;
      } else {
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = cutImageElementHtml;
        const frag = document.createDocumentFragment();
        while (tempDiv.firstChild) {
          frag.appendChild(tempDiv.firstChild);
        }
        activeRange.deleteContents();
        activeRange.insertNode(frag);
        inserted = true;
      }
    }

    if (!inserted) {
      editor.insertAdjacentHTML("beforeend", cutImageElementHtml);
    }

    setCutImageElementHtml(null);
    setContextMenu(null);
    syncEditorContent();
    setImageRenderTick((t) => t + 1);
    showToast("Image pasted right at your selected spot!");
  }, [cutImageElementHtml, showToast, syncEditorContent]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "x" &&
        selectedImageNode &&
        !imageModalOpen
      ) {
        e.preventDefault();
        handleCutSelectedImage();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "v" &&
        cutImageElementHtml &&
        !imageModalOpen
      ) {
        const active = document.activeElement;
        if (
          editorRef.current &&
          (active === editorRef.current || editorRef.current.contains(active))
        ) {
          e.preventDefault();
          handlePasteCutImage();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedImageNode,
    cutImageElementHtml,
    imageModalOpen,
    handleCutSelectedImage,
    handlePasteCutImage,
  ]);

  const selectedCategoryObj = TAXONOMY.find((c) => c.name === category);
  const availableSubs = selectedCategoryObj?.subcategories || [];

  // Rich Text Formatting Helpers (focus & selection preserved!)
  const execCmd = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    syncEditorContent();
  };

  const handleToggleHeadingOrBlock = (tagName: "H2" | "H3" | "BLOCKQUOTE") => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) {
      document.execCommand("formatBlock", false, `<${tagName.toLowerCase()}>`);
      syncEditorContent();
      return;
    }

    const anchorEl =
      sel.anchorNode instanceof HTMLElement
        ? sel.anchorNode
        : sel.anchorNode?.parentElement;
    const existing = anchorEl?.closest(tagName.toLowerCase());

    if (existing && editorRef.current.contains(existing)) {
      document.execCommand("formatBlock", false, "<p>");
      // Robust DOM fallback if browser leaves the tag
      if (existing.parentElement && editorRef.current.contains(existing)) {
        const p = document.createElement("p");
        p.innerHTML = existing.innerHTML;
        existing.parentElement.replaceChild(p, existing);
        const range = document.createRange();
        range.selectNodeContents(p);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } else {
      document.execCommand("formatBlock", false, `<${tagName.toLowerCase()}>`);
      // Robust DOM fallback
      const newAnchor = window.getSelection()?.anchorNode;
      const newEl =
        newAnchor instanceof HTMLElement ? newAnchor : newAnchor?.parentElement;
      if (!newEl?.closest(tagName.toLowerCase())) {
        let block: HTMLElement | null = anchorEl || null;
        while (
          block &&
          block.parentElement !== editorRef.current &&
          block !== editorRef.current
        ) {
          block = block.parentElement;
        }
        if (
          block &&
          block !== editorRef.current &&
          editorRef.current.contains(block)
        ) {
          const replacement = document.createElement(tagName.toLowerCase());
          replacement.innerHTML = block.innerHTML;
          block.parentElement?.replaceChild(replacement, block);
          const range = document.createRange();
          range.selectNodeContents(replacement);
          range.collapse(false);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    }
    syncEditorContent();
  };

  const handleInsertLink = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0).cloneRange();

    const url = window.prompt("Enter destination link URL (https://...):");
    if (!url) return;

    const normalizedUrl =
      url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")
        ? url
        : `https://${url}`;

    editorRef.current.focus();
    sel.removeAllRanges();
    sel.addRange(range);

    if (range.collapsed) {
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${escapeHtmlAttr(normalizedUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtmlAttr(normalizedUrl)}</a>`
      );
    } else {
      document.execCommand("createLink", false, normalizedUrl);
      editorRef.current.querySelectorAll("a").forEach((a) => {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
      });
    }
    syncEditorContent();
  };

  // Block normalization helpers for Up/Down paragraph move & drag-and-drop
  const normalizeEditorBlocks = () => {
    const editor = editorRef.current;
    if (!editor) return;
    Array.from(editor.childNodes).forEach((node) => {
      if (
        node.nodeType === Node.TEXT_NODE &&
        node.textContent &&
        node.textContent.trim().length > 0
      ) {
        const p = document.createElement("p");
        editor.insertBefore(p, node);
        p.appendChild(node);
      } else if (
        node.nodeType === Node.ELEMENT_NODE &&
        (node as HTMLElement).tagName === "DIV" &&
        !(node as HTMLElement).id &&
        !(node as HTMLElement).classList.contains("image-toolbar") &&
        !(node as HTMLElement).classList.contains("image-resizer")
      ) {
        const div = node as HTMLElement;
        const p = document.createElement("p");
        p.innerHTML = div.innerHTML;
        editor.insertBefore(p, div);
        div.remove();
      }
    });
  };

  const normalizeImageTarget = (node: HTMLImageElement): HTMLElement => {
    const editor = editorRef.current;
    const fig = (node.closest("figure") || node) as HTMLElement;
    if (editor && fig.parentElement && fig.parentElement !== editor) {
      let blockParent: HTMLElement | null = fig;
      while (
        blockParent &&
        blockParent.parentElement !== editor &&
        blockParent.parentElement
      ) {
        blockParent = blockParent.parentElement;
      }
      if (blockParent && blockParent.parentElement === editor) {
        editor.insertBefore(fig, blockParent.nextSibling);
      } else {
        editor.appendChild(fig);
      }
    }
    return fig;
  };

  const getEditorBlocks = (): HTMLElement[] => {
    if (!editorRef.current) return [];
    normalizeEditorBlocks();
    return (Array.from(editorRef.current.children) as HTMLElement[]).filter(
      (el) =>
        el.id !== "image-drop-indicator" &&
        !el.classList.contains("image-toolbar") &&
        !el.classList.contains("image-resizer")
    );
  };

  const handleMoveImageUp = () => {
    if (!selectedImageNode || !editorRef.current) return;
    const target = normalizeImageTarget(selectedImageNode);
    const blocks = getEditorBlocks();
    const idx = blocks.indexOf(target);
    if (idx > 0) {
      editorRef.current.insertBefore(target, blocks[idx - 1]);
      syncEditorContent();
      setImageRenderTick((t) => t + 1);
      showToast("Image moved up 1 paragraph.");
    } else {
      showToast("Image is already at the top.");
    }
  };

  const handleMoveImageDown = () => {
    if (!selectedImageNode || !editorRef.current) return;
    const target = normalizeImageTarget(selectedImageNode);
    const blocks = getEditorBlocks();
    const idx = blocks.indexOf(target);
    if (idx >= 0 && idx < blocks.length - 1) {
      const nextBlock = blocks[idx + 1];
      editorRef.current.insertBefore(target, nextBlock.nextSibling);
      syncEditorContent();
      setImageRenderTick((t) => t + 1);
      showToast("Image moved down 1 paragraph.");
    } else {
      showToast("Image is already at the bottom.");
    }
  };

  // Inline Image Modal Handlers (Florida 24 Style)
  const openInsertImageModal = () => {
    // Save current cursor/selection inside editor so new image lands right there
    const sel = window.getSelection();
    if (
      sel &&
      sel.rangeCount > 0 &&
      editorRef.current?.contains(sel.anchorNode)
    ) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    } else {
      savedRangeRef.current = null;
    }

    setIsEditingImage(false);
    setSelectedImageNode(null);
    setModalImageUrl("");
    setModalImageFilename("");
    setModalImageCaption("");
    setModalImageCredit("");
    setModalImageKeywords([]);
    setModalImageKeywordInput("");
    setImageModalOpen(true);
  };

  const handleEditSelectedImage = () => {
    if (!selectedImageNode) return;
    setIsEditingImage(true);
    setModalImageUrl(selectedImageNode.src);
    setModalImageFilename("edited-image");

    const figure = selectedImageNode.closest("figure");
    const keywordsAttr =
      figure?.getAttribute("data-keywords") || selectedImageNode.alt || "";
    const parsedKw = keywordsAttr
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k && k !== "Article image")
      .slice(0, 4);
    setModalImageKeywords(parsedKw);

    if (figure) {
      const captionEl = figure.querySelector("figcaption");
      if (captionEl) {
        const textSpan = captionEl.querySelector(".caption-text, span:first-child");
        const creditSpan = captionEl.querySelector(".credit-text");
        setModalImageCaption(textSpan?.textContent?.trim() || "");
        setModalImageCredit(
          creditSpan?.textContent?.replace(/^\(|\)$/g, "").trim() || ""
        );
      } else {
        setModalImageCaption("");
        setModalImageCredit("");
      }
    } else {
      setModalImageCaption("");
      setModalImageCredit("");
    }

    setModalImageKeywordInput("");
    setImageModalOpen(true);
  };

  const handleModalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingModalImg(true);
    try {
      const uploaded = await uploadCompressedImage(file, "articles");
      setModalImageUrl(uploaded.url);
      setModalImageFilename(uploaded.filename);
      showToast(`Uploaded & compressed "${file.name}"`);
    } catch {
      window.alert("Could not process that image file. Please try another.");
    } finally {
      setUploadingModalImg(false);
    }
  };

  const handleModalKeywordKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = modalImageKeywordInput.trim().replace(/^,+|,+$/g, "");
      if (
        val &&
        !modalImageKeywords.includes(val) &&
        modalImageKeywords.length < 4
      ) {
        setModalImageKeywords((prev) => [...prev, val]);
        setModalImageKeywordInput("");
      }
    }
  };

  const handleConfirmInsertOrEditImage = () => {
    if (!modalImageUrl.trim()) {
      window.alert("Please paste an image URL or upload an image file.");
      return;
    }

    const altText =
      modalImageKeywords.join(", ") || modalImageCaption || "Article image";
    const hasCaption = Boolean(
      modalImageCaption.trim() || modalImageCredit.trim()
    );

    if (isEditingImage && selectedImageNode) {
      const oldSrc = selectedImageNode.src;
      selectedImageNode.src = modalImageUrl.trim();
      selectedImageNode.alt = altText;

      const figure = selectedImageNode.closest("figure");
      if (figure) {
        figure.setAttribute("data-keywords", altText);
        const existingCap = figure.querySelector("figcaption");
        if (existingCap) existingCap.remove();

        if (hasCaption) {
          const cap = document.createElement("figcaption");
          cap.className =
            "text-sm flex justify-between items-start gap-3 text-[#555555] mt-2 font-normal not-italic px-0.5";
          cap.innerHTML = `<span class="caption-text text-left font-normal not-italic">${escapeHtmlAttr(
            modalImageCaption.trim()
          )}</span>${
            modalImageCredit.trim()
              ? `<span class="credit-text text-right not-italic text-[#737373] text-[0.82em] uppercase tracking-[0.04em] shrink-0">(${escapeHtmlAttr(
                  modalImageCredit.trim()
                )})</span>`
              : ""
          }`;
          figure.appendChild(cap);
        }
      }

      if (!image || image === oldSrc) {
        setImage(modalImageUrl.trim());
        if (modalImageCaption.trim()) setImageCaption(modalImageCaption.trim());
        if (modalImageCredit.trim()) setImageCredit(modalImageCredit.trim());
      }

      setPendingImages((prev) => [
        ...prev,
        {
          url: modalImageUrl.trim(),
          filename: modalImageFilename || "article-image",
          caption: modalImageCaption.trim(),
          credit: modalImageCredit.trim(),
          seo_keywords: modalImageKeywords.join(", "),
        },
      ]);

      syncEditorContent();
      setImageRenderTick((t) => t + 1);
      showToast("Image updated!");
    } else {
      const figureHtml = buildFigureHtml(
        modalImageUrl,
        altText,
        modalImageCaption,
        modalImageCredit
      );

      if (editorRef.current) {
        let placed = false;
        const saved = savedRangeRef.current;

        if (saved && editorRef.current.contains(saved.startContainer)) {
          const anchorEl =
            saved.startContainer instanceof HTMLElement
              ? saved.startContainer
              : saved.startContainer.parentElement;
          const block = anchorEl?.closest(
            "p, h1, h2, h3, blockquote, ul, ol, pre, figure"
          );
          if (block && block.parentElement === editorRef.current) {
            block.insertAdjacentHTML("afterend", figureHtml);
            placed = true;
          } else {
            editorRef.current.focus();
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(saved);
              document.execCommand("insertHTML", false, figureHtml);
              placed = true;
            }
          }
        }

        if (!placed) {
          editorRef.current.insertAdjacentHTML("beforeend", figureHtml);
        }
      }

      // Auto-set Featured Image if empty
      if (!image) {
        setImage(modalImageUrl.trim());
        setImageCaption(modalImageCaption.trim());
        setImageCredit(modalImageCredit.trim());
      }

      setPendingImages((prev) => [
        ...prev,
        {
          url: modalImageUrl.trim(),
          filename: modalImageFilename || "article-image",
          caption: modalImageCaption.trim(),
          credit: modalImageCredit.trim(),
          seo_keywords: modalImageKeywords.join(", "),
        },
      ]);

      syncEditorContent();
      showToast("Image inserted into story!");
    }

    setImageModalOpen(false);
    setIsEditingImage(false);
    setModalImageUrl("");
    setModalImageFilename("");
    setModalImageCaption("");
    setModalImageCredit("");
    setModalImageKeywords([]);
    setModalImageKeywordInput("");
    savedRangeRef.current = null;
  };

  // Manual corner resize drag handle
  const handleResizeStart = (e: React.MouseEvent, corner: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedImageNode) return;

    const figure = selectedImageNode.closest("figure") as HTMLElement | null;
    const targetElement = figure || selectedImageNode;
    const startX = e.clientX;
    const startWidth = targetElement.getBoundingClientRect().width;
    const maxWidth =
      editorRef.current?.getBoundingClientRect().width || startWidth + 400;

    targetElement.classList.remove("w-1/3", "w-1/2", "w-full");

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const isLeft = corner.includes("w");
      const rawWidth = isLeft ? startWidth - deltaX : startWidth + deltaX;
      const clampedWidth = Math.max(120, Math.min(maxWidth, rawWidth));

      targetElement.style.width = `${Math.round(clampedWidth)}px`;
      selectedImageNode.style.width = "100%";
      selectedImageNode.style.height = "auto";

      if (figure) {
        const cap = figure.querySelector("figcaption") as HTMLElement | null;
        if (cap) {
          const scaled = Math.max(
            10,
            Math.min(14, Math.round(clampedWidth * 0.021))
          );
          cap.style.fontSize = `${scaled}px`;
        }
      }
      setImageRenderTick((t) => t + 1);
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      syncEditorContent();
      setImageRenderTick((t) => t + 1);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  // Preset S / M / FULL size buttons
  const handleSetImageSize = (size: "w-1/3" | "w-1/2" | "w-full") => {
    if (!selectedImageNode) return;
    const figure = selectedImageNode.closest("figure") as HTMLElement | null;
    const target = figure || selectedImageNode;

    target.style.width = "";
    target.classList.remove("w-1/3", "w-1/2", "w-full");
    target.classList.add(size);
    selectedImageNode.style.width = "100%";
    selectedImageNode.style.height = "auto";

    if (figure) {
      const cap = figure.querySelector("figcaption") as HTMLElement | null;
      if (cap) {
        cap.style.fontSize =
          size === "w-1/3" ? "11px" : size === "w-1/2" ? "12.5px" : "13.5px";
      }
    }

    syncEditorContent();
    setImageRenderTick((t) => t + 1);
  };

  // Alignment / Wrap buttons
  const handleSetImageAlign = (
    align: "float-left" | "mx-auto" | "float-right"
  ) => {
    if (!selectedImageNode) return;
    const target = (selectedImageNode.closest("figure") ||
      selectedImageNode) as HTMLElement;
    target.classList.remove(
      "float-left",
      "mx-auto",
      "float-right",
      "clear-both",
      "mr-6",
      "ml-6"
    );
    target.classList.add(align);
    if (align === "float-left") target.classList.add("mr-6");
    if (align === "float-right") target.classList.add("ml-6");
    if (align === "mx-auto") target.classList.add("clear-both");

    syncEditorContent();
    setImageRenderTick((t) => t + 1);
  };

  const handleDeleteSelectedImage = () => {
    if (!selectedImageNode) return;
    const fig = selectedImageNode.closest("figure");
    if (fig) fig.remove();
    else selectedImageNode.remove();
    setSelectedImageNode(null);
    setContextMenu(null);
    syncEditorContent();
    showToast("Image removed from story.");
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFeaturedImg(true);
    try {
      const uploaded = await uploadCompressedImage(file, "articles");
      setImage(uploaded.url);
      showToast(`Featured image uploaded ("${file.name}")`);
    } catch {
      window.alert("Could not upload image. Please try another file.");
    } finally {
      setUploadingFeaturedImg(false);
    }
  };

  const handleInsertFeaturedAtTop = () => {
    if (!image.trim() || !editorRef.current) return;
    const figHtml = buildFigureHtml(
      image,
      title || "Featured article image",
      imageCaption,
      imageCredit
    );
    editorRef.current.insertAdjacentHTML("afterbegin", figHtml);
    syncEditorContent();
    showToast("Featured image placed at top — drag or resize it anywhere!");
  };

  const toggleSubcategory = (subName: string) => {
    setSubcategories((prev) =>
      prev.includes(subName)
        ? prev.filter((s) => s !== subName)
        : [...prev, subName]
    );
  };

  const handleAutoGenerateSEO = () => {
    const cleanedWords = title
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 3)
      .join(" ");
    setFocusKeyword(cleanedWords);

    const plainBody = (editorRef.current?.innerHTML || content)
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const sourceText = deck.trim() || plainBody;
    setCardSummary(
      sourceText.slice(0, 120) + (sourceText.length > 120 ? "..." : "")
    );
    setMetaDescription(sourceText.slice(0, 160));
    if (!slugTouched) setSlug(slugify(title));
    showToast("SEO fields auto-generated!");
  };

  const handlePersist = async (
    nextStatus: "draft" | "pending" | "published" | "rejected" | "trash"
  ) => {
    setErrorMsg("");
    const currentHtml = editorRef.current?.innerHTML || content;

    if (!title.trim()) {
      setErrorMsg("Please enter a story headline before saving.");
      return;
    }
    if (
      nextStatus === "pending" &&
      !currentHtml.replace(/<[^>]*>/g, "").trim() &&
      !currentHtml.includes("<img")
    ) {
      setErrorMsg("Please write story content before submitting for review.");
      return;
    }

    // Fallback featured image from first inline image if not explicitly set
    let finalImage = image;
    if (!finalImage) {
      const match = currentHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (match?.[1]) finalImage = match[1];
    }

    setSaving(true);
    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: ArticleData = {
      id: initialArticle?.id,
      writer_email: initialArticle?.writer_email || userEmail,
      writer_name: writerName.trim() || userName,
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      deck: deck.trim(),
      content: currentHtml,
      category,
      subcategories,
      tags: parsedTags,
      read_time: readTime || estimateReadTime(currentHtml),
      status: nextStatus,
      card_summary: cardSummary.trim(),
      focus_keyword: focusKeyword.trim(),
      meta_description: metaDescription.trim(),
      image: finalImage,
      image_caption: imageCaption.trim(),
      image_credit: imageCredit.trim(),
      pending_images: pendingImages,
      homepage_placement: isAdminMode ? homepagePlacement : "None",
      is_sponsored: isSponsored,
    };

    try {
      const method = initialArticle?.id ? "PUT" : "POST";
      const res = await fetch("/api/articles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data?.error || "Failed to save story to database.");
        setSaving(false);
        return;
      }

      setPendingImages([]);
      onSaveSuccess(
        {
          ...payload,
          id: data.id || data.article?.id || initialArticle?.id,
          slug: data.slug || data.article?.slug || payload.slug,
        },
        nextStatus
      );
    } catch {
      setErrorMsg(
        "Could not reach the backend API. Make sure Forbes/backend and XAMPP MySQL are running."
      );
    } finally {
      setSaving(false);
    }
  };

  const liveHtml = editorRef.current?.innerHTML || content;
  const wordCount = countWords(liveHtml);

  const activeImageTarget = selectedImageNode
    ? selectedImageNode.closest("figure") || selectedImageNode
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7]">
      {/* FULL-SCREEN TOP EDITOR BAR (No Left Sidebar!) */}
      <header className="sticky top-0 z-40 h-[62px] bg-[#181716] text-white px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-white/10">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-white/85 hover:text-white shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="h-5 w-px bg-white/20 hidden sm:block" />
          <div className="hidden sm:flex items-center gap-3 text-[12px] text-white/70">
            <span className="font-semibold text-white/95 truncate max-w-[260px]">
              {isAdminMode ? "Admin Review Editor" : "Story Editor"}
            </span>
            <span>•</span>
            <span>{wordCount} words</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {readTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-white text-[12.5px] font-semibold rounded-[4px] transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handlePersist("draft")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-[#181716] hover:bg-gray-200 text-[12.5px] font-semibold rounded-[4px] transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Draft"}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              handlePersist(isAdminMode ? "published" : "pending")
            }
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#DC0000] hover:bg-[#B30000] text-white text-[12.5px] font-semibold rounded-[4px] transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isAdminMode ? "Approve & Publish" : "Submit"}</span>
          </button>
        </div>
      </header>

      {errorMsg && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-2.5 text-[13px] text-red-700 font-medium">
          {errorMsg}
        </div>
      )}

      {/* FULL-SCREEN 2-COLUMN WORKSPACE (Left Canvas | Right Florida-24 Tabbed Settings) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] min-h-0">
        {/* LEFT: Writing Canvas */}
        <div className="p-4 sm:p-8 lg:p-10 flex justify-center">
          <div className="w-full max-w-[820px] bg-white border border-[#E5E5E5] rounded-[4px] shadow-sm p-6 sm:p-10 space-y-5 h-fit">
            {/* Headline */}
            <div>
              <label className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#767676] mb-1.5">
                Headline *
              </label>
              <textarea
                rows={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Write a compelling headline..."
                className="w-full font-serif font-bold text-[26px] sm:text-[32px] leading-[1.2] text-[#181716] border-b border-[#E5E5E5] pb-2 focus:outline-none focus:border-[#181716] resize-none"
              />
            </div>

            {/* Deck / Subheadline */}
            <div>
              <label className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#767676] mb-1.5">
                Deck / Summary
              </label>
              <textarea
                rows={2}
                value={deck}
                onChange={(e) => setDeck(e.target.value)}
                placeholder="Short summary appearing in Topline and article cards..."
                className="w-full font-serif text-[16px] leading-[1.5] text-[#333333] border border-[#E2E2E2] rounded-[4px] p-3 focus:outline-none focus:border-[#007AC8]"
              />
            </div>

            {/* Rich Text Formatting Toolbar — onMouseDown preventDefault keeps selection & focus! */}
            <div>
              <div
                className="sticky top-[62px] z-30 flex flex-wrap items-center gap-0.5 p-2 bg-[#F7F7F7] border border-[#E2E2E2] border-b-0 rounded-t-[4px] shadow-xs"
                onMouseDown={(e) => e.preventDefault()}
              >
                {[
                  {
                    key: "bold",
                    icon: Bold,
                    label: "Bold",
                    fn: () => execCmd("bold"),
                  },
                  {
                    key: "italic",
                    icon: Italic,
                    label: "Italic",
                    fn: () => execCmd("italic"),
                  },
                  {
                    key: "underline",
                    icon: Underline,
                    label: "Underline",
                    fn: () => execCmd("underline"),
                  },
                  {
                    key: "h2",
                    icon: Heading2,
                    label: "Heading 2 (Toggle)",
                    fn: () => handleToggleHeadingOrBlock("H2"),
                  },
                  {
                    key: "h3",
                    icon: Heading3,
                    label: "Heading 3 (Toggle)",
                    fn: () => handleToggleHeadingOrBlock("H3"),
                  },
                  {
                    key: "blockquote",
                    icon: Quote,
                    label: "Blockquote (Toggle)",
                    fn: () => handleToggleHeadingOrBlock("BLOCKQUOTE"),
                  },
                  {
                    key: "ul",
                    icon: List,
                    label: "Bullet List",
                    fn: () => execCmd("insertUnorderedList"),
                  },
                  {
                    key: "ol",
                    icon: ListOrdered,
                    label: "Numbered List",
                    fn: () => execCmd("insertOrderedList"),
                  },
                  {
                    key: "link",
                    icon: Link2,
                    label: "Insert Link",
                    fn: handleInsertLink,
                  },
                  {
                    key: "left",
                    icon: AlignLeft,
                    label: "Align Left",
                    fn: () => execCmd("justifyLeft"),
                  },
                  {
                    key: "center",
                    icon: AlignCenter,
                    label: "Align Center",
                    fn: () => execCmd("justifyCenter"),
                  },
                  {
                    key: "right",
                    icon: AlignRight,
                    label: "Align Right",
                    fn: () => execCmd("justifyRight"),
                  },
                  {
                    key: "undo",
                    icon: Undo,
                    label: "Undo",
                    fn: () => execCmd("undo"),
                  },
                  {
                    key: "redo",
                    icon: Redo,
                    label: "Redo",
                    fn: () => execCmd("redo"),
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  const isActive = Boolean(activeFormats[tool.key]);
                  return (
                    <button
                      key={tool.label}
                      type="button"
                      title={tool.label}
                      onClick={tool.fn}
                      className={`p-2 rounded transition-colors ${
                        isActive
                          ? "bg-[#181716] text-white"
                          : "text-[#333333] hover:bg-white hover:text-[#181716]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}

                {/* Right side of toolbar: Paste Cut Image (when cut) + INSERT IMAGE */}
                <div className="ml-auto flex items-center gap-1.5 pl-2">
                  {cutImageElementHtml && (
                    <button
                      type="button"
                      onClick={handlePasteCutImage}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold uppercase tracking-wider transition-colors"
                      title="Paste cut image at cursor position"
                    >
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>Paste Image</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={openInsertImageModal}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-red-50 hover:bg-red-100 text-[#DC0000] border border-[#DC0000]/30 text-[11px] font-bold uppercase tracking-wider transition-colors"
                    title="Insert image into article"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Insert Image</span>
                  </button>
                </div>
              </div>

              {/* Relative Wrapper for Floating Image Toolbar & Manual Resize Overlay */}
              <div ref={canvasWrapperRef} className="relative">
                {/* Floating Image Toolbar (appears when clicking any image) */}
                {selectedImageNode && (
                  <div
                    className="image-toolbar absolute z-30 bg-[#1e293b] text-white rounded-[4px] shadow-2xl border border-slate-700 px-2 py-1.5 flex flex-wrap items-center gap-1.5"
                    style={{
                      top: toolbarPosition.top,
                      left: toolbarPosition.left,
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={handleEditSelectedImage}
                      className="inline-flex items-center gap-1 bg-[#DC0000] hover:bg-[#B30000] text-white px-2.5 py-1 rounded-[3px] text-[11px] font-bold transition-colors"
                      title="Edit this image, caption, credit, and tags"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCutSelectedImage}
                      className="inline-flex items-center gap-1 bg-slate-700 hover:bg-slate-600 text-amber-300 px-2 py-1 rounded-[3px] text-[11px] font-bold transition-colors"
                      title="Cut image to move it elsewhere"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      <span>Cut</span>
                    </button>

                    <div className="w-px h-4 bg-slate-600 mx-0.5" />

                    {/* Size Presets: S / M / FULL */}
                    <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                      Size
                    </span>
                    {[
                      { label: "S", cls: "w-1/3" as const },
                      { label: "M", cls: "w-1/2" as const },
                      { label: "F", cls: "w-full" as const },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => handleSetImageSize(opt.cls)}
                        title={
                          opt.label === "S"
                            ? "Small (1/3 width)"
                            : opt.label === "M"
                            ? "Medium (1/2 width)"
                            : "Full Width"
                        }
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-[3px] transition-colors ${
                          activeImageTarget?.classList.contains(opt.cls)
                            ? "bg-white text-[#181716]"
                            : "text-slate-200 hover:bg-slate-700"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}

                    <div className="w-px h-4 bg-slate-600 mx-0.5" />

                    {/* Alignment Controls */}
                    <button
                      type="button"
                      onClick={() => handleSetImageAlign("float-left")}
                      title="Float Left"
                      className={`p-1 rounded-[3px] transition-colors ${
                        activeImageTarget?.classList.contains("float-left")
                          ? "bg-white text-[#181716]"
                          : "text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetImageAlign("mx-auto")}
                      title="Center"
                      className={`p-1 rounded-[3px] transition-colors ${
                        activeImageTarget?.classList.contains("mx-auto")
                          ? "bg-white text-[#181716]"
                          : "text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetImageAlign("float-right")}
                      title="Float Right"
                      className={`p-1 rounded-[3px] transition-colors ${
                        activeImageTarget?.classList.contains("float-right")
                          ? "bg-white text-[#181716]"
                          : "text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="w-px h-4 bg-slate-600 mx-0.5" />

                    {/* Up / Down Paragraph Move Buttons */}
                    <button
                      type="button"
                      onClick={handleMoveImageUp}
                      title="Move Image Up 1 Paragraph"
                      className="p-1 rounded-[3px] text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleMoveImageDown}
                      title="Move Image Down 1 Paragraph"
                      className="p-1 rounded-[3px] text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>

                    <div className="w-px h-4 bg-slate-600 mx-0.5" />

                    <button
                      type="button"
                      onClick={handleDeleteSelectedImage}
                      title="Delete Image"
                      className="p-1 rounded-[3px] text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Manual Corner Resize Overlay */}
                {selectedImageNode && (
                  <div
                    className="image-resizer absolute border-2 border-[#007AC8] pointer-events-none z-20"
                    style={{
                      top: imageRect.top,
                      left: imageRect.left,
                      width: imageRect.width,
                      height: imageRect.height,
                    }}
                  >
                    {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                      <div
                        key={corner}
                        onMouseDown={(e) => handleResizeStart(e, corner)}
                        title="Drag to resize image manually"
                        className="absolute w-3 h-3 bg-white border-2 border-[#007AC8] pointer-events-auto"
                        style={{
                          top: corner.includes("n") ? -6 : "auto",
                          bottom: corner.includes("s") ? -6 : "auto",
                          left: corner.includes("w") ? -6 : "auto",
                          right: corner.includes("e") ? -6 : "auto",
                          cursor: `${corner}-resize`,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Editable Story Canvas */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Start writing your story here... Use Insert Image above to add, resize, drag & drop images between paragraphs."
                  onInput={() => {
                    syncEditorContent();
                    captureCaretRange();
                  }}
                  onKeyUp={captureCaretRange}
                  onMouseUp={captureCaretRange}
                  onClick={(e) => {
                    captureCaretRange();
                    const target = e.target as HTMLElement;
                    if (target.tagName === "IMG") {
                      setSelectedImageNode(target as HTMLImageElement);
                      setImageRenderTick((t) => t + 1);
                    } else if (
                      !target.closest(".image-toolbar") &&
                      !target.closest(".image-resizer")
                    ) {
                      setSelectedImageNode(null);
                    }
                  }}
                  onContextMenu={(e) => {
                    const target = e.target as HTMLElement;
                    const img =
                      target.tagName === "IMG"
                        ? (target as HTMLImageElement)
                        : target.closest("figure")?.querySelector("img");
                    if (img) {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedImageNode(img as HTMLImageElement);
                      setContextMenu({
                        x: Math.min(window.innerWidth - 230, Math.max(10, e.clientX)),
                        y: Math.min(window.innerHeight - 360, Math.max(10, e.clientY)),
                      });
                    }
                  }}
                  onDragStart={(e) => {
                    const target = e.target as HTMLElement;
                    const img =
                      target.tagName === "IMG"
                        ? target
                        : target.closest("figure")?.querySelector("img");
                    if (img) {
                      const fig = (img.closest("figure") || img) as HTMLElement;
                      draggedFigureRef.current = fig;
                      fig.style.opacity = "0.4";
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", "forbes-image");
                    }
                  }}
                  onDragOver={(e) => {
                    if (!draggedFigureRef.current || !editorRef.current) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    normalizeEditorBlocks();

                    const blocks = (
                      Array.from(editorRef.current.children) as HTMLElement[]
                    ).filter(
                      (el) =>
                        el !== draggedFigureRef.current &&
                        el.id !== "image-drop-indicator" &&
                        !el.classList.contains("image-toolbar") &&
                        !el.classList.contains("image-resizer")
                    );
                    if (blocks.length === 0) return;

                    let chosenBlock: HTMLElement | null = null;
                    let chosenPos: "before" | "after" = "after";

                    const elUnder = document.elementFromPoint(
                      e.clientX,
                      e.clientY
                    );
                    if (elUnder && editorRef.current.contains(elUnder)) {
                      let cand: HTMLElement | null = elUnder as HTMLElement;
                      while (cand && cand.parentElement !== editorRef.current) {
                        cand = cand.parentElement;
                      }
                      if (
                        cand &&
                        cand !== draggedFigureRef.current &&
                        cand.id !== "image-drop-indicator"
                      ) {
                        chosenBlock = cand;
                        const r = cand.getBoundingClientRect();
                        chosenPos =
                          e.clientY <= r.top + r.height / 2 ? "before" : "after";
                      }
                    }

                    if (!chosenBlock) {
                      for (let i = 0; i < blocks.length; i++) {
                        const b = blocks[i];
                        const r = b.getBoundingClientRect();
                        if (e.clientY <= r.top + r.height / 2) {
                          chosenBlock = b;
                          chosenPos = "before";
                          break;
                        } else if (
                          i === blocks.length - 1 ||
                          e.clientY <= r.bottom + 12
                        ) {
                          chosenBlock = b;
                          chosenPos = "after";
                          break;
                        }
                      }
                    }

                    if (!chosenBlock) {
                      chosenBlock = blocks[blocks.length - 1];
                      chosenPos = "after";
                    }

                    dropTargetBlockRef.current = {
                      element: chosenBlock,
                      position: chosenPos,
                    };

                    let indicator = document.getElementById(
                      "image-drop-indicator"
                    );
                    if (!indicator) {
                      indicator = document.createElement("div");
                      indicator.id = "image-drop-indicator";
                      indicator.className =
                        "h-1.5 bg-[#DC0000] rounded-full my-2 shadow-sm pointer-events-none animate-pulse w-full";
                    }

                    if (chosenPos === "before") {
                      editorRef.current.insertBefore(indicator, chosenBlock);
                    } else {
                      editorRef.current.insertBefore(
                        indicator,
                        chosenBlock.nextSibling
                      );
                    }
                  }}
                  onDragLeave={(e) => {
                    if (
                      e.relatedTarget &&
                      !editorRef.current?.contains(e.relatedTarget as Node)
                    ) {
                      document.getElementById("image-drop-indicator")?.remove();
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    document.getElementById("image-drop-indicator")?.remove();
                    if (draggedFigureRef.current && editorRef.current) {
                      const editor = editorRef.current;
                      const dragged = draggedFigureRef.current;
                      dragged.style.opacity = "1";

                      let placed = false;
                      if (
                        dropTargetBlockRef.current &&
                        dropTargetBlockRef.current.element.parentElement === editor &&
                        dropTargetBlockRef.current.element !== dragged
                      ) {
                        const { element, position } = dropTargetBlockRef.current;
                        editor.insertBefore(
                          dragged,
                          position === "before" ? element : element.nextSibling
                        );
                        placed = true;
                      }

                      if (!placed && "caretRangeFromPoint" in document) {
                        const range = (document as any).caretRangeFromPoint(
                          e.clientX,
                          e.clientY
                        ) as Range | null;
                        if (range && editor.contains(range.startContainer)) {
                          let block: HTMLElement | null =
                            range.startContainer instanceof HTMLElement
                              ? range.startContainer
                              : range.startContainer.parentElement;
                          while (block && block.parentElement !== editor && block !== editor) {
                            block = block.parentElement;
                          }
                          if (block && block !== editor && block !== dragged) {
                            const rect = block.getBoundingClientRect();
                            const insertBefore = e.clientY <= rect.top + rect.height / 2;
                            editor.insertBefore(
                              dragged,
                              insertBefore ? block : block.nextSibling
                            );
                            placed = true;
                          }
                        }
                      }

                      if (!placed) {
                        const blocks = (Array.from(editor.children) as HTMLElement[]).filter(
                          (el) => el !== dragged && el.id !== "image-drop-indicator"
                        );
                        for (const b of blocks) {
                          const rect = b.getBoundingClientRect();
                          if (e.clientY <= rect.top + rect.height / 2) {
                            editor.insertBefore(dragged, b);
                            placed = true;
                            break;
                          }
                        }
                      }

                      syncEditorContent();
                      setImageRenderTick((t) => t + 1);
                      showToast("Image moved to your selected spot!");
                      draggedFigureRef.current = null;
                      dropTargetBlockRef.current = null;
                    }
                  }}
                  onDragEnd={() => {
                    document.getElementById("image-drop-indicator")?.remove();
                    if (draggedFigureRef.current) {
                      draggedFigureRef.current.style.opacity = "1";
                      draggedFigureRef.current = null;
                    }
                    dropTargetBlockRef.current = null;
                  }}
                  className="editor-canvas min-h-[460px] p-5 border border-[#E2E2E2] rounded-b-[4px] max-w-none font-serif text-[16.5px] leading-[1.85] text-[#181716] focus:outline-none focus:border-[#007AC8]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Florida 24-Style Tabbed Editor Settings Panel (Details | SEO) */}
        <aside className="bg-white border-l border-[#E5E5E5] flex flex-col lg:h-[calc(100vh-62px)] lg:sticky lg:top-[62px]">
          <div className="grid grid-cols-2 border-b border-[#E5E5E5] shrink-0">
            <button
              type="button"
              onClick={() => setSidebarTab("details")}
              className={`py-3.5 text-[12px] font-bold uppercase tracking-[0.12em] border-b-2 transition-colors ${
                sidebarTab === "details"
                  ? "border-[#DC0000] text-[#181716] bg-white"
                  : "border-transparent text-[#737373] bg-[#FAFAFA] hover:text-[#181716]"
              }`}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("seo")}
              className={`py-3.5 text-[12px] font-bold uppercase tracking-[0.12em] border-b-2 transition-colors ${
                sidebarTab === "seo"
                  ? "border-[#DC0000] text-[#181716] bg-white"
                  : "border-transparent text-[#737373] bg-[#FAFAFA] hover:text-[#181716]"
              }`}
            >
              SEO
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {sidebarTab === "details" ? (
              <>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Author Byline
                  </label>
                  <input
                    type="text"
                    value={writerName}
                    onChange={(e) => setWriterName(e.target.value)}
                    disabled={!isAdminMode}
                    className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px] bg-white disabled:bg-[#F7F7F7] disabled:text-[#666666]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Main Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setSubcategories([]);
                    }}
                    className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13.5px] bg-white focus:outline-none focus:border-[#181716]"
                  >
                    {TAXONOMY.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {availableSubs.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                      Subcategories ({subcategories.length} selected)
                    </label>
                    <div className="border border-[#E5E5E5] rounded-[4px] p-3 max-h-[170px] overflow-y-auto space-y-2 bg-[#FAFAFA]">
                      {availableSubs.map((sub) => (
                        <label
                          key={sub.slug}
                          className="flex items-center gap-2.5 text-[12.5px] text-[#333333] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={subcategories.includes(sub.name)}
                            onChange={() => toggleSubcategory(sub.name)}
                            className="rounded border-gray-300 text-[#DC0000] focus:ring-[#DC0000]"
                          />
                          <span>{sub.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {isAdminMode && (
                  <div className="p-3.5 bg-[#FFF8F6] border border-[#DC0000]/25 rounded-[4px]">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#DC0000] mb-1.5">
                      Homepage Placement (Priority)
                    </label>
                    <select
                      value={homepagePlacement}
                      onChange={(e) => setHomepagePlacement(e.target.value)}
                      className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px] bg-white focus:outline-none focus:border-[#DC0000]"
                    >
                      {HOMEPAGE_PLACEMENTS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#6F6F6F] mt-1.5">
                      Overrides section placement on the homepage while still
                      appearing on category &amp; subcategory pages.
                    </p>
                  </div>
                )}

                <div className="space-y-3 pt-2 border-t border-[#EFEFEF]">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#555555] flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Featured Image</span>
                  </label>

                  {image && (
                    <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden rounded-[4px] border border-[#E2E2E2]">
                      <img
                        src={image}
                        alt="Featured preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setImage("")}
                        aria-label="Remove image"
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-[#DC0000]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="Paste image URL (https://...)"
                    className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12.5px]"
                  />

                  <label className="block w-full text-center py-2 px-3 border border-dashed border-[#CCCCCC] hover:border-[#181716] rounded-[4px] text-[12px] font-semibold text-[#333333] cursor-pointer transition-colors">
                    {uploadingFeaturedImg ? "Uploading & compressing..." : "Upload Image File"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingFeaturedImg}
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>

                  {image && (
                    <button
                      type="button"
                      onClick={handleInsertFeaturedAtTop}
                      className="w-full py-1.5 px-3 bg-[#F3F4F6] hover:bg-[#E5E5E5] text-[#181716] border border-[#DCDCDC] rounded-[4px] text-[11.5px] font-semibold transition-colors"
                    >
                      Insert / Copy into Story Canvas
                    </button>
                  )}

                  <input
                    type="text"
                    value={imageCaption}
                    onChange={(e) => setImageCaption(e.target.value)}
                    placeholder="Image caption"
                    className="w-full h-[36px] px-3 border border-[#E2E2E2] rounded-[4px] text-[12px]"
                  />
                  <input
                    type="text"
                    value={imageCredit}
                    onChange={(e) => setImageCredit(e.target.value)}
                    placeholder="Photo credit (e.g. Getty Images)"
                    className="w-full h-[36px] px-3 border border-[#E2E2E2] rounded-[4px] text-[12px]"
                  />
                </div>

                <div className="space-y-3 pt-2 border-t border-[#EFEFEF]">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="AI, Markets, Strategy"
                      className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                      Estimated Read Time
                    </label>
                    <input
                      type="text"
                      value={readTime}
                      onChange={(e) => setReadTime(e.target.value)}
                      className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-[12.5px] font-medium text-[#333333] pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSponsored}
                      onChange={(e) => setIsSponsored(e.target.checked)}
                      className="rounded border-gray-300 text-[#DC0000] focus:ring-[#DC0000]"
                    />
                    <span>Mark as Sponsored Content</span>
                  </label>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleAutoGenerateSEO}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#181716] hover:bg-[#333333] text-white text-[12.5px] font-semibold py-2.5 rounded-[4px] transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Auto-Generate SEO Metadata</span>
                </button>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12px] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                    Focus Keyword
                  </label>
                  <input
                    type="text"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    placeholder="2–3 main keywords"
                    className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[13px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1">
                    Card Summary
                  </label>
                  <textarea
                    rows={3}
                    value={cardSummary}
                    onChange={(e) => setCardSummary(e.target.value)}
                    placeholder="Short teaser shown on homepage & category cards..."
                    className="w-full p-2.5 border border-[#DCDCDC] rounded-[4px] text-[12.5px]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555]">
                      Meta Description
                    </label>
                    <span
                      className={`text-[10.5px] font-semibold ${
                        metaDescription.length > 160
                          ? "text-red-600"
                          : "text-[#737373]"
                      }`}
                    >
                      {metaDescription.length} / 160
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder="Search engine snippet description..."
                    className="w-full p-2.5 border border-[#DCDCDC] rounded-[4px] text-[12.5px]"
                  />
                </div>

                <div className="border border-[#E5E5E5] rounded-[4px] p-3.5 bg-[#FAFAFA] space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                    Search Result Preview
                  </p>
                  <p className="text-[11px] text-[#006621] truncate">
                    forbes.com/news/{slug || "article-slug"}
                  </p>
                  <p className="text-[15px] font-medium text-[#1A0DAB] leading-snug line-clamp-2">
                    {title || "Your Story Headline"}
                  </p>
                  <p className="text-[12px] text-[#545454] line-clamp-2">
                    {metaDescription ||
                      deck ||
                      "Your meta description will appear here."}
                  </p>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Right-Click Context Menu for Images Inside Editor */}
      {contextMenu && (
        <div
          className="fixed z-[110] bg-[#1e293b] text-white rounded-[4px] shadow-2xl border border-slate-700 py-1.5 w-[220px] text-[12px] font-medium select-none"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-700/80 mb-1">
            Image Actions
          </p>
          <button
            type="button"
            onClick={() => {
              handleEditSelectedImage();
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 hover:bg-slate-700 flex items-center gap-2 text-left"
          >
            <Edit className="w-3.5 h-3.5" /> Edit Image &amp; Caption
          </button>
          <button
            type="button"
            onClick={handleCutSelectedImage}
            className="w-full px-3 py-1.5 hover:bg-slate-700 flex items-center gap-2 text-left text-amber-300"
          >
            <Scissors className="w-3.5 h-3.5" /> Cut Image
          </button>
          {cutImageElementHtml && (
            <button
              type="button"
              onClick={handlePasteCutImage}
              className="w-full px-3 py-1.5 hover:bg-slate-700 flex items-center gap-2 text-left text-emerald-300"
            >
              <Clipboard className="w-3.5 h-3.5" /> Paste Cut Image Here
            </button>
          )}
          <div className="h-px bg-slate-700/80 my-1" />
          <button
            type="button"
            onClick={() => {
              handleMoveImageUp();
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 hover:bg-slate-700 flex items-center gap-2 text-left"
          >
            <ChevronUp className="w-3.5 h-3.5" /> Move Up 1 Paragraph
          </button>
          <button
            type="button"
            onClick={() => {
              handleMoveImageDown();
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 hover:bg-slate-700 flex items-center gap-2 text-left"
          >
            <ChevronDown className="w-3.5 h-3.5" /> Move Down 1 Paragraph
          </button>
          <div className="h-px bg-slate-700/80 my-1" />
          <button
            type="button"
            onClick={handleDeleteSelectedImage}
            className="w-full px-3 py-1.5 hover:bg-red-900/50 text-red-400 flex items-center gap-2 text-left"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Image
          </button>
        </div>
      )}

      {/* Floating Cut Image Helper Pill */}
      {cutImageElementHtml && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[105] bg-[#1e293b] text-white px-4 py-2.5 rounded-full shadow-2xl border border-slate-700 flex items-center gap-3 text-[12px] font-semibold"
        >
          <Scissors className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Image cut — place cursor in any gap:</span>
          <button
            type="button"
            onClick={handlePasteCutImage}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 rounded-full text-white font-bold inline-flex items-center gap-1"
          >
            <Clipboard className="w-3.5 h-3.5" /> Paste Here
          </button>
          <button
            type="button"
            onClick={() => setCutImageElementHtml(null)}
            className="text-slate-400 hover:text-white"
            aria-label="Cancel cut"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* INSERT / EDIT IMAGE POPUP MODAL (Florida 24 Style) */}
      {imageModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setImageModalOpen(false)}
        >
          <div
            className="bg-white rounded-[6px] max-w-xl w-full shadow-2xl border border-[#E5E5E5] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="h-[56px] px-6 border-b border-[#EFEFEF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[4px] bg-red-50 text-[#DC0000] flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <h3 className="text-[14.5px] font-bold text-[#181716]">
                  {isEditingImage
                    ? "Edit / Replace Article Image"
                    : "Insert Article Image"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="p-1.5 rounded hover:bg-gray-100 text-[#666666]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 max-h-[72vh] overflow-y-auto">
              {/* Live Thumbnail Preview */}
              {modalImageUrl && (
                <div className="aspect-[16/9] bg-[#F5F5F5] border border-[#E2E2E2] rounded-[4px] overflow-hidden">
                  <img
                    src={modalImageUrl}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Paste Image URL
                </label>
                <input
                  type="text"
                  value={modalImageUrl}
                  onChange={(e) => setModalImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full h-[40px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12.5px] font-mono focus:outline-none focus:border-[#181716]"
                />
              </div>

              <div className="relative flex items-center justify-center py-1">
                <div className="w-full border-t border-[#E5E5E5]" />
                <span className="absolute bg-white px-3 text-[10px] font-bold uppercase tracking-wider text-[#888888]">
                  OR Upload File
                </span>
              </div>

              <div className="border-2 border-dashed border-[#D5D5D5] hover:border-[#181716] rounded-[4px] p-3.5 bg-[#FAFAFA] transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingModalImg}
                  onChange={handleModalFileUpload}
                  className="text-[12.5px] text-[#444444] file:mr-3 file:py-1.5 file:px-3 file:rounded-[4px] file:border-0 file:text-[12px] file:font-bold file:bg-[#181716] file:text-white hover:file:bg-[#333333] cursor-pointer w-full"
                />
                {uploadingModalImg && (
                  <p className="text-[11.5px] font-semibold text-[#DC0000] mt-2">
                    Compressing &amp; uploading image...
                  </p>
                )}
              </div>

              {/* Image SEO Keywords / Tags (Max 4) */}
              <div className="bg-red-50/60 border border-[#DC0000]/20 rounded-[4px] p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11.5px] font-bold text-[#181716] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#DC0000]" />
                    <span>Image SEO Tags / Keywords</span>
                  </label>
                  <span className="text-[10px] font-bold text-[#DC0000] bg-red-100 px-2 py-0.5 rounded-full">
                    {modalImageKeywords.length} / 4
                  </span>
                </div>
                <input
                  type="text"
                  value={modalImageKeywordInput}
                  onChange={(e) => setModalImageKeywordInput(e.target.value)}
                  onKeyDown={handleModalKeywordKeyDown}
                  placeholder="Type tag & press Enter or comma (e.g. Wall Street, AI)"
                  className="w-full h-[38px] px-3 bg-white border border-[#DCDCDC] rounded-[4px] text-[12.5px] focus:outline-none focus:border-[#DC0000]"
                />
                {modalImageKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {modalImageKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() =>
                          setModalImageKeywords((prev) =>
                            prev.filter((k) => k !== kw)
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#181716] border border-[#DC0000]/30 hover:bg-red-100 text-[11px] font-bold"
                      >
                        #{kw}
                        <X className="w-3 h-3 text-[#777777]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Image Caption (Visible below image to readers)
                </label>
                <input
                  type="text"
                  value={modalImageCaption}
                  onChange={(e) => setModalImageCaption(e.target.value)}
                  placeholder="Describe what readers see in this photo..."
                  className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12.5px]"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Image Credit / Source (Optional)
                </label>
                <input
                  type="text"
                  value={modalImageCredit}
                  onChange={(e) => setModalImageCredit(e.target.value)}
                  placeholder="e.g. Getty Images, Reuters, AP Photo"
                  className="w-full h-[38px] px-3 border border-[#DCDCDC] rounded-[4px] text-[12.5px]"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 bg-[#FAFAFA] border-t border-[#EFEFEF] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="px-4 py-2 text-[12.5px] font-semibold text-[#555555] hover:text-[#181716]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmInsertOrEditImage}
                disabled={!modalImageUrl.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#DC0000] hover:bg-[#B30000] disabled:opacity-50 text-white text-[12.5px] font-bold rounded-[4px]"
              >
                {isEditingImage ? (
                  <>
                    <Edit className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Insert Image</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL — Exact "Other Article Pages" Layout (Single Scrollbar!) */}
      {showPreview && (
        <div
          className="fixed inset-0 z-[90] bg-white overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Article Preview"
        >
          {/* Sticky Preview Header */}
          <div className="sticky top-0 z-20 h-[54px] bg-[#181716] text-white px-4 sm:px-6 flex items-center justify-between">
            <span className="text-[12px] font-bold uppercase tracking-[0.14em]">
              Live Preview — Standard Article Layout
            </span>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-[4px] text-[12.5px] font-semibold"
            >
              <X className="w-4 h-4" />
              <span>Close Preview</span>
            </button>
          </div>

          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 pb-16">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] mb-3 flex items-center gap-2">
              <span className="text-[#DC0000]">BREAKING</span>
              <span className="text-[#CCCCCC]">|</span>
              <span className="text-[#555555]">{category}</span>
            </div>

            <h1 className="font-serif font-normal text-[32px] sm:text-[42px] lg:text-[46px] leading-[1.16] text-[#181716] max-w-[920px]">
              {title || "Untitled Story"}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[13.5px] text-[#333333]">
              <p>
                By{" "}
                <span className="font-bold text-[#181716] underline">
                  {writerName || userName}
                </span>
                , Forbes Staff.
              </p>
              <span className="px-3.5 py-1 rounded-[4px] text-[12px] font-semibold border border-[#007AC8] text-[#007AC8]">
                Follow Author
              </span>
            </div>
            <p className="text-[12px] text-[#666666] mt-2">
              Preview Mode • {readTime}
            </p>

            <div className="mt-4 pb-5 border-b border-[#EFEFEF] flex items-center gap-4 text-[#007AC8]">
              <Share2 className="w-[18px] h-[18px]" />
              <Bookmark className="w-[18px] h-[18px]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10 pt-6">
              <div className="min-w-0 overflow-x-hidden">
                {(deck || (image && !/<img\b/i.test(liveHtml))) && (
                  <div className="bg-[#FCF5F2] p-5 sm:p-7 rounded-[2px]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D84315] mb-2.5">
                      TOPLINE
                    </p>
                    {deck && (
                      <p className="font-serif text-[16.5px] sm:text-[17.5px] leading-[1.6] text-[#181716] mb-5 break-words">
                        {deck}
                      </p>
                    )}
                    {image && !/<img\b/i.test(liveHtml) && (
                      <figure>
                        <div className="w-full aspect-[16/10] bg-gray-100 overflow-hidden">
                          <img
                            src={image}
                            alt={title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {(imageCaption || imageCredit) && (
                          <figcaption className="mt-2 text-[11.5px] text-[#555555]">
                            {imageCaption && <p>{imageCaption}</p>}
                            {imageCredit && (
                              <p className="uppercase tracking-[0.05em] text-[10px] font-semibold text-[#737373] mt-0.5">
                                {imageCredit}
                              </p>
                            )}
                          </figcaption>
                        )}
                      </figure>
                    )}
                  </div>
                )}

                <div className="mt-8 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D84315] mb-3">
                    KEY FACTS
                  </p>
                  <article
                    className="article-body-prose max-w-none font-serif text-[17px] text-[#181716] leading-[1.8]"
                    dangerouslySetInnerHTML={{
                      __html:
                        liveHtml || "<p><em>No story body written yet.</em></p>",
                    }}
                  />
                </div>
              </div>

              <aside className="space-y-6">
                <div className="border border-dashed border-[#D9D9D9] bg-[#FAFAFA] h-[250px] flex flex-col items-center justify-center text-center p-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#888888]">
                    ADVERTISEMENT
                  </span>
                  <p className="text-[12px] text-[#AAAAAA] mt-1">
                    300 × 250 Slot
                  </p>
                </div>
                <div className="border-t-[3px] border-[#181716] pt-4 text-[13px] text-[#666666]">
                  <p className="font-bold text-[#181716] mb-2">More To Read</p>
                  <p>
                    Related published articles appear here automatically on the
                    live page.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[120] bg-[#181716] text-white px-4 py-2.5 rounded-[4px] shadow-2xl border border-white/10 inline-flex items-center gap-2 text-[12.5px] font-semibold">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
