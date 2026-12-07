import { useState, ChangeEvent } from 'react';
import { X, Upload, RotateCcw, Download, Check } from 'lucide-react';
import { StudioConfig, ServiceItem } from '../data/studioData';
import { UiStrings } from '../data/translations';

interface StudioEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  config: StudioConfig;
  onChange: (next: StudioConfig) => void;
  onReset: () => void;
  strings: UiStrings['editor'];
}

type EditorTab = 'services' | 'photos' | 'contacts';

export function StudioEditorDrawer({
  isOpen,
  onClose,
  config,
  onChange,
  onReset,
  strings,
}: StudioEditorDrawerProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('services');
  const [savedFeedback, setSavedFeedback] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (
    e: ChangeEvent<HTMLInputElement>,
    applyUrl: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyUrl(reader.result);
        flashSaved();
      }
    };
    reader.readAsDataURL(file);
  };

  const flashSaved = () => {
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const updateService = (index: number, patch: Partial<ServiceItem>) => {
    const nextServices = config.services.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...config, services: nextServices });
  };

  const updateVariantPrice = (serviceIndex: number, variantIndex: number, price: string) => {
    const target = config.services[serviceIndex];
    if (!target?.variants) return;
    const nextVariants = target.variants.map((v, vIdx) =>
      vIdx === variantIndex ? { ...v, price } : v
    );
    updateService(serviceIndex, { variants: nextVariants });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'elit-lash-studio-config.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A211C]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={strings.title}
    >
      <div className="relative w-full max-w-2xl bg-[#FAF6F1] h-full flex flex-col border-l border-[#B68D52]/25 shadow-2xl">
        <div className="px-6 py-5 bg-[#FFFDF9] border-b border-[#B68D52]/20 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#2A211C]">
              {strings.title}
            </h2>
            <p className="text-xs text-[#6E5F55] mt-0.5">{strings.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.closeAria}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#2A211C] hover:bg-[#EFE6DD] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-3 border-b border-[#B68D52]/15 bg-[#FAF6F1] flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'services', label: strings.tabServices },
              { id: 'photos', label: strings.tabPhotos },
              { id: 'contacts', label: strings.tabContacts },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                activeTab === tab.id
                  ? 'bg-[#2A211C] text-[#FFFDF9]'
                  : 'bg-[#EFE6DD] text-[#6E5F55] hover:text-[#2A211C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'services' && (
            <div className="space-y-5">
              {config.services.map((service, idx) => (
                <div
                  key={service.id}
                  className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-xl font-semibold text-[#2A211C]">
                      {service.title}
                    </span>
                    <span className="text-xs text-[#96703B]">{service.categoryLabel}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#6E5F55]">{strings.serviceName}</span>
                      <input
                        type="text"
                        value={service.title}
                        onChange={(e) => updateService(idx, { title: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C] focus:outline-none focus:border-[#B68D52]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#6E5F55]">{strings.mainPrice}</span>
                      <input
                        type="text"
                        value={service.price}
                        onChange={(e) => updateService(idx, { price: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C] tabular-nums focus:outline-none focus:border-[#B68D52]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#6E5F55]">{strings.duration}</span>
                      <input
                        type="text"
                        value={service.duration}
                        onChange={(e) => updateService(idx, { duration: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C] focus:outline-none focus:border-[#B68D52]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#6E5F55]">{strings.categoryLabel}</span>
                      <input
                        type="text"
                        value={service.categoryLabel}
                        onChange={(e) => updateService(idx, { categoryLabel: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C] focus:outline-none focus:border-[#B68D52]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#6E5F55]">{strings.description}</span>
                    <textarea
                      rows={2}
                      value={service.description}
                      onChange={(e) => updateService(idx, { description: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C] focus:outline-none focus:border-[#B68D52]"
                    />
                  </label>

                  {service.variants && service.variants.length > 0 && (
                    <div className="pt-2 border-t border-[#B68D52]/15 space-y-2">
                      <div className="text-xs font-medium text-[#6E5F55]">
                        {strings.variantsTitle}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {service.variants.map((variant, vIdx) => (
                          <div key={variant.label} className="flex items-center gap-2">
                            <span className="text-xs text-[#6E5F55] min-w-[115px] truncate">
                              {variant.label}
                            </span>
                            <input
                              type="text"
                              value={variant.price}
                              onChange={(e) => updateVariantPrice(idx, vIdx, e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-md text-[#2A211C] tabular-nums focus:outline-none focus:border-[#B68D52]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'photos' && (
            <div className="space-y-5">
              <div className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-xl p-5 space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#2A211C]">
                  {strings.heroAboutPhotosTitle}
                </h3>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#6E5F55]">{strings.heroPhoto}</div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={config.hero.image}
                      onChange={(e) =>
                        onChange({
                          ...config,
                          hero: { ...config.hero, image: e.target.value },
                        })
                      }
                      className="flex-1 px-3 py-2 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#EFE6DD] hover:bg-[#B68D52] hover:text-[#FFFDF9] text-[#2A211C] rounded-lg cursor-pointer transition-colors whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      {strings.upload}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, (url) =>
                            onChange({ ...config, hero: { ...config.hero, image: url } })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#6E5F55]">{strings.aboutPhoto}</div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={config.about.image}
                      onChange={(e) =>
                        onChange({
                          ...config,
                          about: { ...config.about, image: e.target.value },
                        })
                      }
                      className="flex-1 px-3 py-2 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#EFE6DD] hover:bg-[#B68D52] hover:text-[#FFFDF9] text-[#2A211C] rounded-lg cursor-pointer transition-colors whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      {strings.upload}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, (url) =>
                            onChange({ ...config, about: { ...config.about, image: url } })
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-xl p-5 space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#2A211C]">
                  {strings.servicePhotosTitle}
                </h3>
                {config.services.map((service, idx) => (
                  <div key={service.id} className="space-y-1.5">
                    <div className="text-xs font-medium text-[#6E5F55]">{service.title}</div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={service.image}
                        onChange={(e) => updateService(idx, { image: e.target.value })}
                        className="flex-1 px-3 py-2 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                      />
                      <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#EFE6DD] hover:bg-[#B68D52] hover:text-[#FFFDF9] text-[#2A211C] rounded-lg cursor-pointer transition-colors whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        {strings.upload}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) => updateService(idx, { image: url }))
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-xl p-5 space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#2A211C]">
                  {strings.galleryPhotosTitle}
                </h3>
                {config.galleryPairs.map((pair, idx) => (
                  <div
                    key={pair.id}
                    className="space-y-3 pb-3 border-b border-[#B68D52]/10 last:border-b-0 last:pb-0"
                  >
                    <div className="text-sm font-medium text-[#2A211C]">{pair.title}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-xs text-[#6E5F55]">{strings.beforePhoto}</span>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={pair.beforeImage}
                            onChange={(e) => {
                              const nextPairs = config.galleryPairs.map((p, pIdx) =>
                                pIdx === idx ? { ...p, beforeImage: e.target.value } : p
                              );
                              onChange({ ...config, galleryPairs: nextPairs });
                            }}
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg"
                          />
                          <label className="px-2.5 py-1.5 text-xs bg-[#EFE6DD] rounded-lg cursor-pointer flex items-center">
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, (url) => {
                                  const nextPairs = config.galleryPairs.map((p, pIdx) =>
                                    pIdx === idx ? { ...p, beforeImage: url } : p
                                  );
                                  onChange({ ...config, galleryPairs: nextPairs });
                                })
                              }
                            />
                          </label>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs text-[#6E5F55]">{strings.afterPhoto}</span>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={pair.afterImage}
                            onChange={(e) => {
                              const nextPairs = config.galleryPairs.map((p, pIdx) =>
                                pIdx === idx ? { ...p, afterImage: e.target.value } : p
                              );
                              onChange({ ...config, galleryPairs: nextPairs });
                            }}
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg"
                          />
                          <label className="px-2.5 py-1.5 text-xs bg-[#EFE6DD] rounded-lg cursor-pointer flex items-center">
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e, (url) => {
                                  const nextPairs = config.galleryPairs.map((p, pIdx) =>
                                    pIdx === idx ? { ...p, afterImage: url } : p
                                  );
                                  onChange({ ...config, galleryPairs: nextPairs });
                                })
                              }
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contacts' && (
            <div className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-xl p-5 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#2A211C]">
                {strings.contactsTitle}
              </h3>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#6E5F55]">{strings.studioName}</span>
                <input
                  type="text"
                  value={config.contacts.studioName}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      contacts: { ...config.contacts, studioName: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#6E5F55]">{strings.fullAddress}</span>
                <input
                  type="text"
                  value={config.contacts.fullAddress}
                  onChange={(e) =>
                    onChange({
                      ...config,
                      contacts: { ...config.contacts, fullAddress: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#6E5F55]">{strings.phoneDisplay}</span>
                  <input
                    type="text"
                    value={config.contacts.phoneDisplay}
                    onChange={(e) =>
                      onChange({
                        ...config,
                        contacts: { ...config.contacts, phoneDisplay: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C] tabular-nums"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#6E5F55]">{strings.whatsappUrl}</span>
                  <input
                    type="text"
                    value={config.contacts.whatsappUrl}
                    onChange={(e) =>
                      onChange({
                        ...config,
                        contacts: { ...config.contacts, whatsappUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#6E5F55]">{strings.workingHours}</span>
                  <input
                    type="text"
                    value={config.contacts.workingHours}
                    onChange={(e) =>
                      onChange({
                        ...config,
                        contacts: { ...config.contacts, workingHours: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#6E5F55]">{strings.googleMapsUrl}</span>
                  <input
                    type="text"
                    value={config.contacts.googleMapsUrl}
                    onChange={(e) =>
                      onChange({
                        ...config,
                        contacts: { ...config.contacts, googleMapsUrl: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-[#FAF6F1] border border-[#B68D52]/25 rounded-lg text-[#2A211C]"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#FFFDF9] border-t border-[#B68D52]/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onReset();
                flashSaved();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#6E5F55] hover:text-[#2A211C] bg-[#EFE6DD] rounded-lg transition-colors min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {strings.reset}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2A211C] bg-[#EFE6DD] hover:bg-[#DFD2C2] rounded-lg transition-colors min-h-[40px]"
            >
              <Download className="w-3.5 h-3.5" />
              {strings.exportJson}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              flashSaved();
              onClose();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FFFDF9] bg-[#2A211C] hover:bg-[#96703B] rounded-lg transition-colors min-h-[40px]"
          >
            {savedFeedback ? <Check className="w-4 h-4" /> : null}
            {savedFeedback ? strings.saved : strings.done}
          </button>
        </div>
      </div>
    </div>
  );
}
