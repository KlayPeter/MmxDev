import React, { useMemo, useState, useEffect } from 'react';
import {
  Camera,
  CaretLeft,
  CaretRight,
  MapPin,
  Plus,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import { PageBanner } from '../components/PageBanner';
import { NativeDialog } from '../components/NativeDialog';
import { NowSpinningShelf } from '../components/NowSpinningShelf';
import { CrosshairDivider } from '../components/ArchitecturalFrame';
import { SectionHeader } from '../components/SectionHeader';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { useToast } from '../context/ToastContext';
import { MOCK_MEDIA_PHOTOS } from '../data/media';
import { contentStore } from '../services/contentStore';
import { MediaCategory, MediaPhoto } from '../types';
import { playSound } from '../utils/sound';

const CATEGORIES: MediaCategory[] = [
  '全部',
  '桌面与工位',
  '城市光影',
  '设计灵感',
  'AI 视觉',
  '日常随拍',
];

const Media: React.FC = () => {
  const { showToast } = useToast();
  const [userPhotos, setUserPhotos] = useState<MediaPhoto[]>(() => contentStore.getUserPhotos());
  const [category, setCategory] = useState<MediaCategory>('全部');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add photo form state
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('惠州');
  const [photoCategory, setPhotoCategory] =
    useState<Exclude<MediaCategory, '全部'>>('日常随拍');
  const [camera, setCamera] = useState('iPhone / Local');
  const [specs, setSpecs] = useState('35mm · f/1.8 · ISO 100');
  const [imageUrl, setImageUrl] = useState('');

  const allPhotos = useMemo(() => [...userPhotos, ...MOCK_MEDIA_PHOTOS], [userPhotos]);

  const filteredPhotos = useMemo(() => {
    if (category === '全部') return allPhotos;
    return allPhotos.filter((p) => p.category === category);
  }, [allPhotos, category]);

  const activePhoto =
    activePhotoIndex !== null ? filteredPhotos[activePhotoIndex] ?? null : null;

  // Keyboard arrow navigation inside Lightbox
  useEffect(() => {
    if (activePhotoIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        playSound('tick');
        setActivePhotoIndex((i) =>
          i === null ? null : (i + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        playSound('tick');
        setActivePhotoIndex((i) =>
          i === null ? null : (i - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhotoIndex, filteredPhotos.length]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    playSound('chime');
    contentStore.saveUserPhoto({
      title: title.trim(),
      caption: caption.trim() || '记录生活与灵感的定格瞬间。',
      imageUrl: imageUrl.trim(),
      category: photoCategory,
      location: location.trim() || '未知坐标',
      date: new Date().toISOString().slice(0, 10).replace(/-/g, '/'),
      camera: camera.trim() || 'Camera',
      specs: specs.trim() || 'Auto',
      aspect: 'landscape',
      accentColor: '#d55c13',
    });
    const savedTitle = title.trim();
    setUserPhotos(contentStore.getUserPhotos());
    setAddModalOpen(false);
    setTitle('');
    setCaption('');
    setImageUrl('');
    showToast({ text: `已将《${savedTitle}》保存到影像画廊`, tone: 'success' });
  };

  return (
    <div>
      <PageBanner
        title="影像与媒体"
        subtitle="记录桌面工位、城市光影、设计灵感与音乐唱片。当前预置了高质感 Mock 影像，点击右上角即可本地试传或后续替换真实图床。"
        badge={`${allPhotos.length} 帧定格`}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setAddModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--gray-12)] text-[var(--gray-1)] text-[12.5px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={14} weight="bold" aria-hidden="true" />
            <span>记录一张影像</span>
          </button>
        }
      />

      {/* Spring-Sliding Category Filter Pills */}
      <SegmentedTabs
        layoutId="media-cat-tabs"
        ariaLabel="影像分类筛选"
        variant="pills"
        sound="tick"
        className="mb-8"
        value={category}
        onChange={(next) => {
          setCategory(next);
          setActivePhotoIndex(null);
        }}
        items={CATEGORIES.map((cat) => ({ id: cat, label: cat }))}
      />

      {/* Editorial Photography Grid with Calibration Viewfinder Brackets */}
      <div className="columns-1 sm:columns-2 gap-4 space-y-4">
        {filteredPhotos.map((photo, idx) => (
          <figure
            key={photo.id}
            className="break-inside-avoid calibration-frame group rounded-2xl border border-[var(--gray-4)] bg-[var(--gray-1)] overflow-hidden transition-colors hover:border-[var(--gray-6)]"
          >
            <span className="calibration-corners" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setActivePhotoIndex(idx);
              }}
              className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--signal)]"
            >
              <div className="relative overflow-hidden bg-[var(--gray-2)]">
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                    photo.aspect === 'portrait'
                      ? 'aspect-[4/5]'
                      : photo.aspect === 'square'
                      ? 'aspect-square'
                      : 'aspect-[4/3]'
                  }`}
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-md text-white font-mono text-[10px]">
                  {photo.category}
                </span>
                {photo.isMock && (
                  <span className="absolute top-3 right-3 px-1.5 py-0.5 rounded bg-black/55 backdrop-blur-md text-white/80 font-mono text-[9.5px]">
                    MOCK
                  </span>
                )}
              </div>

              <figcaption className="p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[var(--gray-12)] group-hover:text-[var(--signal)] transition-colors truncate">
                    {photo.title}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--gray-7)] shrink-0">
                    {photo.date}
                  </span>
                </div>
                <p className="text-[12.5px] text-[var(--gray-8)] line-clamp-2 leading-relaxed">
                  {photo.caption}
                </p>
                <div className="pt-1 flex items-center justify-between gap-2 font-mono text-[10.5px] text-[var(--gray-7)]">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin size={11} aria-hidden="true" />
                    {photo.location}
                  </span>
                  <span className="truncate">{photo.specs}</span>
                </div>
              </figcaption>
            </button>
          </figure>
        ))}
      </div>

      <CrosshairDivider className="my-12" />

      {/* Audio / Vinyl Corner */}
      <section>
        <SectionHeader
          index="02"
          title="循环唱片角"
          subtitle="Soundtrack for Coding"
        />
        <NowSpinningShelf />
      </section>

      {/* Native <dialog> EXIF Lightbox Modal */}
      <NativeDialog
        open={activePhoto !== null}
        onClose={() => setActivePhotoIndex(null)}
        ariaLabel={activePhoto ? `查看照片 ${activePhoto.title}` : '照片预览'}
        className="w-full max-w-3xl"
      >
        {activePhoto && (
          <div className="flex flex-col max-h-[88dvh]">
            <div className="relative bg-[#0f0d0a] flex items-center justify-center overflow-hidden">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[60dvh] w-auto object-contain"
              />
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="上一张"
                    onClick={() => {
                      playSound('tick');
                      setActivePhotoIndex(
                        ((activePhotoIndex ?? 0) - 1 + filteredPhotos.length) %
                          filteredPhotos.length
                      );
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <CaretLeft size={18} weight="bold" />
                  </button>
                  <button
                    type="button"
                    aria-label="下一张"
                    onClick={() => {
                      playSound('tick');
                      setActivePhotoIndex(((activePhotoIndex ?? 0) + 1) % filteredPhotos.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <CaretRight size={18} weight="bold" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 bg-[var(--gray-1)] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-semibold text-[var(--gray-12)]">
                    {activePhoto.title}
                  </h3>
                  <span className="px-2 py-0.5 rounded font-mono text-[10.5px] bg-[var(--gray-2)] border border-[var(--gray-4)] text-[var(--gray-8)]">
                    {activePhoto.category}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--gray-9)] leading-relaxed">
                  {activePhoto.caption}
                </p>
              </div>

              <div className="shrink-0 space-y-1 font-mono text-[11px] text-[var(--gray-8)] sm:text-right">
                <div className="inline-flex sm:justify-end items-center gap-1.5 text-[var(--gray-11)]">
                  <Camera size={13} aria-hidden="true" />
                  <span>{activePhoto.camera}</span>
                </div>
                <div>{activePhoto.specs}</div>
                <div>
                  {activePhoto.location} · {activePhoto.date}
                </div>
                {activePhoto.isUserAdded && (
                  <button
                    type="button"
                    onClick={() => {
                      const deleted = activePhoto;
                      playSound('click');
                      setUserPhotos(contentStore.deleteUserPhoto(deleted.id));
                      setActivePhotoIndex(null);
                      showToast({
                        text: `已删除本地影像《${deleted.title}》`,
                        actionLabel: '撤销',
                        onAction: () => {
                          setUserPhotos(contentStore.restoreUserPhoto(deleted));
                          showToast({ text: `已恢复影像《${deleted.title}》`, tone: 'success', durationMs: 2000 });
                        },
                      });
                    }}
                    className="mt-1 inline-flex items-center gap-1 text-red-500 hover:underline cursor-pointer"
                  >
                    <Trash size={12} />
                    <span>删除本地影像</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </NativeDialog>

      {/* Add Photo Modal */}
      <NativeDialog
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        ariaLabel="添加新影像"
        className="w-full max-w-lg"
      >
        <form onSubmit={handleAddPhoto} className="p-5 sm:p-6 space-y-4">
          <div className="pr-8">
            <h2 className="text-[17px] font-semibold text-[var(--gray-12)]">添加一张新影像</h2>
            <p className="text-[12px] text-[var(--gray-8)] mt-0.5">
              支持本地选择图片预览或填入图片链接（保存在本地 Storage，后续可接图床/对象存储 API）。
            </p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed border-[var(--gray-5)] bg-[var(--surface-1)] hover:border-[var(--signal)] text-[12.5px] text-[var(--gray-10)] cursor-pointer transition-colors">
              <UploadSimple size={16} aria-hidden="true" />
              <span>从本地选择图片</span>
              <input type="file" accept="image/*" onChange={handleFilePick} className="sr-only" />
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              required
              placeholder="或者粘贴图片 URL（https://...）*"
              className="w-full rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[12.5px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="标题 *"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            />
            <select
              value={photoCategory}
              onChange={(e) => setPhotoCategory(e.target.value as Exclude<MediaCategory, '全部'>)}
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
            >
              {CATEGORIES.filter((c) => c !== '全部').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="配文 / 拍摄背景"
            className="w-full rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-3 py-2 text-[13px] text-[var(--gray-12)] focus:outline-none focus:border-[var(--signal)]"
          />

          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="地点"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-2.5 py-1.5 text-[12px] text-[var(--gray-12)]"
            />
            <input
              type="text"
              value={camera}
              onChange={(e) => setCamera(e.target.value)}
              placeholder="设备"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-2.5 py-1.5 text-[12px] text-[var(--gray-12)]"
            />
            <input
              type="text"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              placeholder="参数"
              className="rounded-lg border border-[var(--gray-4)] bg-[var(--gray-2)] px-2.5 py-1.5 text-[12px] text-[var(--gray-12)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 hairline-dashed-t">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-3.5 py-2 rounded-lg border border-[var(--gray-4)] text-[12.5px] text-[var(--gray-9)] cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[var(--signal)] text-white text-[12.5px] font-medium hover:opacity-90 cursor-pointer"
            >
              保存到画廊
            </button>
          </div>
        </form>
      </NativeDialog>
    </div>
  );
};

export default Media;
