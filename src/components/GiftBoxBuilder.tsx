import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  DRINK_OPTIONS,
  INGREDIENT_JARS,
  PACKAGING_OPTIONS,
  formatVnd,
  getDiscountTier,
  type DrinkOptionId,
} from '../data/builderData';
import { ZALO_CONTACTS } from '../data/slides';
import { MediaFrame } from './MediaFrame';

interface GiftBoxBuilderProps {
  onBackToCatalogue: () => void;
}

export function GiftBoxBuilder({ onBackToCatalogue }: GiftBoxBuilderProps) {
  const [selectedPkgId, setSelectedPkgId] = useState<string>(PACKAGING_OPTIONS[0].id);
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>(
    PACKAGING_OPTIONS[0].layouts[0].id
  );
  const [pkgExpanded, setPkgExpanded] = useState<boolean>(true);
  const [step2Expanded, setStep2Expanded] = useState<boolean>(true);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);
  const [jarCounts, setJarCounts] = useState<Record<string, number>>({});
  const [selectedDrink, setSelectedDrink] = useState<DrinkOptionId | null>(
    PACKAGING_OPTIONS[0].layouts[0].allowedDrinks[0] ?? null
  );
  const [boxQuantity, setBoxQuantity] = useState<number>(10);
  const [wantLogo, setWantLogo] = useState<boolean>(true);
  const [confirmed, setConfirmed] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [validationMsg, setValidationMsg] = useState<string>('');
  const step2Ref = useRef<HTMLDivElement>(null);
  const step3Ref = useRef<HTMLDivElement>(null);

  const activePkg = useMemo(
    () => PACKAGING_OPTIONS.find((p) => p.id === selectedPkgId) ?? PACKAGING_OPTIONS[0],
    [selectedPkgId]
  );

  const activeLayout = useMemo(
    () => activePkg.layouts.find((l) => l.id === selectedLayoutId) ?? activePkg.layouts[0],
    [activePkg, selectedLayoutId]
  );

  const totalJarsSelected = useMemo(
    () => Object.values(jarCounts).reduce((sum, n) => sum + n, 0),
    [jarCounts]
  );

  const trimJarsToLimit = (counts: Record<string, number>, maxCount: number) => {
    const next: Record<string, number> = {};
    let remaining = maxCount;
    for (const jar of INGREDIENT_JARS) {
      const q = counts[jar.id] ?? 0;
      if (q > 0 && remaining > 0) {
        const take = Math.min(q, remaining);
        next[jar.id] = take;
        remaining -= take;
      }
    }
    return next;
  };

  const scrollToStep3 = () => {
    window.setTimeout(() => {
      step3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectPackage = (pkgId: string) => {
    const pkg = PACKAGING_OPTIONS.find((p) => p.id === pkgId);
    if (!pkg) return;
    const defaultLayout = pkg.layouts[0];
    setSelectedPkgId(pkg.id);
    setSelectedLayoutId(defaultLayout.id);
    setJarCounts((prev) => trimJarsToLimit(prev, defaultLayout.jarCount));
    setSelectedDrink((prev) => {
      if (defaultLayout.allowedDrinks.length === 0) return null;
      if (prev && defaultLayout.allowedDrinks.includes(prev)) return prev;
      return defaultLayout.allowedDrinks[0];
    });
    setConfirmed(false);
    setValidationMsg('');
    setPkgExpanded(false);
    setStep2Expanded(true);
    window.setTimeout(() => {
      step2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectLayout = (layoutId: string) => {
    const layout = activePkg.layouts.find((l) => l.id === layoutId);
    if (!layout) return;
    const trimmed = trimJarsToLimit(jarCounts, layout.jarCount);
    const trimmedTotal = Object.values(trimmed).reduce((sum, n) => sum + n, 0);
    const nextDrink =
      layout.allowedDrinks.length === 0
        ? null
        : selectedDrink && layout.allowedDrinks.includes(selectedDrink)
          ? selectedDrink
          : layout.allowedDrinks[0];

    setSelectedLayoutId(layout.id);
    setJarCounts(trimmed);
    setSelectedDrink(nextDrink);
    setConfirmed(false);
    setValidationMsg('');
    if (trimmedTotal < layout.jarCount || (layout.drinkRequired && !nextDrink)) {
      setStep2Expanded(true);
    }
  };

  const handleAdjustJar = (jarId: string, delta: number) => {
    setConfirmed(false);
    setValidationMsg('');

    const current = jarCounts[jarId] ?? 0;
    const totalOthers = totalJarsSelected - current;
    const maxAllowedForThis = activeLayout.jarCount - totalOthers;
    const nextVal = Math.max(0, Math.min(maxAllowedForThis, current + delta));
    const nextCounts = { ...jarCounts };
    if (nextVal === 0) {
      delete nextCounts[jarId];
    } else {
      nextCounts[jarId] = nextVal;
    }

    const nextTotal = totalOthers + nextVal;
    const hasRequiredDrink =
      !activeLayout.drinkRequired ||
      (selectedDrink !== null && activeLayout.allowedDrinks.includes(selectedDrink));

    setJarCounts(nextCounts);

    if (delta > 0 && nextTotal === activeLayout.jarCount && hasRequiredDrink) {
      setStep2Expanded(false);
      scrollToStep3();
    }
  };

  const handleAutoFill = () => {
    setConfirmed(false);
    setValidationMsg('');
    const next: Record<string, number> = { ...jarCounts };
    let remaining = activeLayout.jarCount - totalJarsSelected;
    let cursor = 0;
    while (remaining > 0) {
      const jar = INGREDIENT_JARS[cursor % INGREDIENT_JARS.length];
      next[jar.id] = (next[jar.id] ?? 0) + 1;
      remaining -= 1;
      cursor += 1;
    }
    setJarCounts(next);
    if (activeLayout.drinkRequired && !selectedDrink && activeLayout.allowedDrinks.length > 0) {
      setSelectedDrink(activeLayout.allowedDrinks[0]);
    }
    setStep2Expanded(false);
    scrollToStep3();
  };

  const handleResetJars = () => {
    setJarCounts({});
    setConfirmed(false);
    setValidationMsg('');
    setStep2Expanded(true);
  };

  const handleQuantityChange = (rawVal: number) => {
    const clamped = Number.isNaN(rawVal) ? 1 : Math.max(1, Math.min(10000, Math.floor(rawVal)));
    setBoxQuantity(clamped);
    if (clamped < 5) {
      setWantLogo(false);
    }
    setConfirmed(false);
  };

  const jarSizeLabel = activeLayout.jarSize === 'nho' ? 'Hũ nhỏ' : 'Hũ lớn';

  const selectedJarLines = useMemo(() => {
    return INGREDIENT_JARS.filter((j) => (jarCounts[j.id] ?? 0) > 0).map((jar) => {
      const count = jarCounts[jar.id] ?? 0;
      const unitPrice = activeLayout.jarSize === 'nho' ? jar.priceSmall : jar.priceLarge;
      return {
        jar,
        count,
        unitPrice,
        lineTotal: unitPrice * count,
      };
    });
  }, [activeLayout.jarSize, jarCounts]);

  const activeDrinkObj =
    selectedDrink && activeLayout.allowedDrinks.includes(selectedDrink)
      ? DRINK_OPTIONS[selectedDrink]
      : null;

  const ingredientsPerBox =
    selectedJarLines.reduce((sum, item) => sum + item.lineTotal, 0) +
    (activeDrinkObj ? activeDrinkObj.price : 0);

  const unitBoxPrice = activePkg.price + ingredientsPerBox;
  const discountInfo = getDiscountTier(boxQuantity);
  const effectiveLogo = discountInfo.canCustomizeLogo && wantLogo;

  const subtotalAllBoxes = unitBoxPrice * boxQuantity;
  const discountAmount = Math.round((subtotalAllBoxes * discountInfo.discountPercent) / 100);
  const grandTotal = subtotalAllBoxes - discountAmount;
  const unitPriceAfterDiscount = Math.round(grandTotal / Math.max(1, boxQuantity));

  const missingJars = Math.max(0, activeLayout.jarCount - totalJarsSelected);
  const missingDrink = activeLayout.drinkRequired && !activeDrinkObj;
  const isBoxComplete = missingJars === 0 && !missingDrink;

  const orderSummaryText = useMemo(() => {
    const lines = [
      `[TƯ VẤN SET QUÀ TẾT TRÂN GIAO 2027]`,
      `- Bao bì: ${activePkg.name} (${formatVnd(activePkg.price)})`,
      `- Cấu hình: ${activeLayout.label}`,
      `- Hũ nguyên liệu (${jarSizeLabel}):`,
      ...selectedJarLines.map(
        (l) => `  • ${l.jar.name} x${l.count} (${formatVnd(l.unitPrice)}/hũ)`
      ),
    ];
    if (activeDrinkObj) {
      lines.push(
        `- Thức uống kèm: ${activeDrinkObj.name} - ${activeDrinkObj.sizeLabel} (${formatVnd(activeDrinkObj.price)})`
      );
    }
    lines.push(`- Đơn giá gốc 1 hộp: ${formatVnd(unitBoxPrice)}`);
    lines.push(`- Số lượng đặt: ${boxQuantity} hộp`);
    if (discountInfo.discountPercent > 0) {
      lines.push(
        `- Chiết khấu áp dụng: -${discountInfo.discountPercent}% (-${formatVnd(discountAmount)})`
      );
    }
    lines.push(
      `- In logo công ty: ${
        discountInfo.canCustomizeLogo
          ? effectiveLogo
            ? 'Có yêu cầu in logo'
            : 'Không yêu cầu'
          : 'Chưa đủ mốc 5 hộp'
      }`
    );
    lines.push(`=> TỔNG DỰ KIẾN: ${formatVnd(grandTotal)} (${formatVnd(unitPriceAfterDiscount)}/hộp)`);
    return lines.join('\n');
  }, [
    activeDrinkObj,
    activeLayout.label,
    activePkg.name,
    activePkg.price,
    boxQuantity,
    discountAmount,
    discountInfo.canCustomizeLogo,
    discountInfo.discountPercent,
    effectiveLogo,
    grandTotal,
    jarSizeLabel,
    selectedJarLines,
    unitBoxPrice,
    unitPriceAfterDiscount,
  ]);

  const handleConfirmAndPrepareZalo = async () => {
    if (!isBoxComplete) {
      const parts: string[] = [];
      if (missingJars > 0) parts.push(`cần chọn đủ thêm ${missingJars} ${jarSizeLabel.toLowerCase()}`);
      if (missingDrink) parts.push('cần chọn 1 chai rượu/trà đi kèm');
      setValidationMsg(`Hộp quà chưa đủ thành phần: ${parts.join(' và ')}.`);
      return;
    }

    setValidationMsg('');
    setConfirmed(true);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(orderSummaryText);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 3000);
      }
    } catch {
      setCopied(false);
    }
  };

  const handleCopyOnly = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(orderSummaryText);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 3000);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Tự thiết kế hộp quà Tết và tính chi phí"
      className="min-h-screen bg-[#FAF5EC] text-[#2A0A0B] py-8 md:py-12"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
        {/* Top Intro */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5D8C3]">
          <div>
            <p className="text-xs font-medium text-[#6E494A] mb-1.5">
              Trân Giao · Tự chọn thành phần theo ngân sách
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl md:text-4xl font-semibold text-[#781214]">
              Tự thiết kế hộp quà & Tính chi phí cụ thể
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5A3A3B] max-w-2xl">
              Chọn mẫu bao bì trước—hệ thống sẽ tự khóa đúng kích thước hũ (nhỏ hoặc lớn) và sức
              chứa tương ứng của từng mẫu hộp.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToCatalogue}
            className="px-4 py-2 text-xs font-semibold text-[#781214] border border-[#781214] hover:bg-[#781214] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
          >
            Xem lại Catalogue 18 trang
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: 3 Builder Steps */}
          <div className="lg:col-span-8 space-y-10">
            {/* BƯỚC 1: BAO BÌ */}
            <div>
              {!pkgExpanded ? (
                <div className="p-4 rounded-xl border border-[#DFCFAF] bg-[#FFFDF9] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-20 h-15 rounded-lg bg-[#F6EFE2] border border-[#EFE5D4] p-1 shrink-0 flex items-center justify-center overflow-hidden">
                        <MediaFrame
                          src={activePkg.imageSrc}
                          alt={`Bao bì ${activePkg.name}`}
                          title={activePkg.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#6E494A]">
                          01. Mẫu bao bì đã chọn
                        </p>
                        <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                          <h2 className="font-editorial text-lg font-semibold text-[#781214]">
                            {activePkg.name}
                          </h2>
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#2A0A0B]">
                            {formatVnd(activePkg.price)}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A3A3B] truncate">{activeLayout.label}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPkgExpanded(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#781214] border border-[#781214] hover:bg-[#781214] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Đổi mẫu hộp</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {activePkg.layouts.length > 1 && (
                    <div className="pt-3 border-t border-[#EFE5D4] flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[#5A3A3B] mr-1">
                        Kiểu chia ngăn:
                      </span>
                      {activePkg.layouts.map((layout) => {
                        const active = layout.id === activeLayout.id;
                        return (
                          <button
                            key={layout.id}
                            type="button"
                            onClick={() => handleSelectLayout(layout.id)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[#781214] text-white border-[#781214]'
                                : 'bg-[#FAF5EC] text-[#4A2526] border-[#DFCFAF] hover:border-[#781214]'
                            }`}
                          >
                            {layout.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-4 mb-4">
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A0A0B]">
                      01. Chọn mẫu bao bì
                    </h2>
                    <span className="font-mono tabular-nums text-xs text-[#6E494A]">
                      Bấm vào mẫu để chọn & chuyển bước 2
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    {PACKAGING_OPTIONS.map((pkg) => {
                      const isSelected = pkg.id === activePkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => handleSelectPackage(pkg.id)}
                          className={`group text-left rounded-xl border p-3 transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#FFFDF9] border-[#781214] ring-2 ring-[#781214]/20 shadow-sm'
                              : 'bg-[#FFFDF9] border-[#E5D8C3] hover:border-[#8B1A1A]'
                          }`}
                        >
                          <div>
                            <div className="overflow-hidden rounded-lg border border-[#EFE5D4] bg-[#F6EFE2] aspect-[4/3] p-1.5 flex items-center justify-center">
                              <MediaFrame
                                src={pkg.imageSrc}
                                alt={`Bao bì ${pkg.name}`}
                                title={pkg.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="mt-3 flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#2A0A0B]">{pkg.name}</h3>
                              <span className="font-mono tabular-nums text-xs font-semibold text-[#781214] shrink-0">
                                {formatVnd(pkg.price)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#6E494A] leading-relaxed">
                              {pkg.capacitySummary}
                            </p>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#EFE5D4] flex items-center justify-between text-[11px] font-semibold">
                            <span className={isSelected ? 'text-[#781214]' : 'text-[#8C6869]'}>
                              {isSelected ? 'Đang chọn · Bấm để xác nhận' : 'Bấm để chọn'}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#781214]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* BƯỚC 2: NGUYÊN LIỆU BÊN TRONG */}
            <div id="builder-step-2" ref={step2Ref} className="scroll-mt-20">
              {!step2Expanded && isBoxComplete ? (
                <div className="p-4 rounded-xl border border-[#DFCFAF] bg-[#FFFDF9] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#6E494A]">
                        02. Nguyên liệu bên trong đã chọn
                      </p>
                      <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                        <h2 className="font-editorial text-lg font-semibold text-[#781214]">
                          {totalJarsSelected}/{activeLayout.jarCount} {jarSizeLabel}
                          {activeDrinkObj ? ` + ${activeDrinkObj.name}` : ''}
                        </h2>
                        <span className="font-mono tabular-nums text-xs font-semibold text-[#2A0A0B]">
                          {formatVnd(ingredientsPerBox)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep2Expanded(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#781214] border border-[#781214] hover:bg-[#781214] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Chọn lại nguyên liệu</span>
                    </button>
                  </div>

                  <div className="pt-2.5 border-t border-[#EFE5D4] flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#4A2526]">
                    {selectedJarLines.map((line) => (
                      <span key={line.jar.id} className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3 text-[#781214] shrink-0" />
                        <span className="font-medium">{line.jar.name}</span>
                        <span className="font-mono tabular-nums text-[#6E494A]">
                          ×{line.count}
                        </span>
                      </span>
                    ))}
                    {activeDrinkObj && (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3 text-[#781214] shrink-0" />
                        <span className="font-medium">
                          {activeDrinkObj.name} ({activeDrinkObj.sizeLabel})
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A0A0B]">
                        02. Chọn nguyên liệu bên trong
                      </h2>
                      <p className="text-xs sm:text-sm text-[#5A3A3B] mt-1">
                        {activePkg.name} sử dụng{' '}
                        <span className="font-semibold text-[#781214]">{jarSizeLabel}</span> · Sức
                        chứa:{' '}
                        <span className="font-mono tabular-nums font-semibold text-[#781214]">
                          {totalJarsSelected} / {activeLayout.jarCount} hũ
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAutoFill}
                        disabled={totalJarsSelected >= activeLayout.jarCount}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#FFFDF9] border border-[#DFCFAF] text-[#781214] hover:border-[#781214] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Điền nhanh gợi ý</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetJars}
                        disabled={totalJarsSelected === 0}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#FFFDF9] border border-[#E5D8C3] text-[#6E494A] hover:text-[#2A0A0B] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Chọn lại</span>
                      </button>
                    </div>
                  </div>

                  {/* Drink / Tea Slot placed first when packaging includes a drink/tea */}
                  {activeLayout.allowedDrinks.length > 0 && (
                    <div className="mb-4 p-4 rounded-xl border border-[#DFCFAF] bg-[#FFFDF9]">
                      <p className="text-xs font-semibold text-[#781214] mb-3">
                        Chọn 01 thức uống đi kèm theo cấu hình của {activePkg.name}:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeLayout.allowedDrinks.map((drinkId) => {
                          const drink = DRINK_OPTIONS[drinkId];
                          const isChosen = selectedDrink === drink.id;
                          return (
                            <button
                              key={drink.id}
                              type="button"
                              onClick={() => {
                                setSelectedDrink(drink.id);
                                setConfirmed(false);
                                setValidationMsg('');
                                if (totalJarsSelected === activeLayout.jarCount) {
                                  setStep2Expanded(false);
                                  scrollToStep3();
                                }
                              }}
                              className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                                isChosen
                                  ? 'bg-[#FAF5EC] border-[#781214] ring-1 ring-[#781214]'
                                  : 'bg-white border-[#E5D8C3] hover:border-[#781214]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <MediaFrame
                                  src={drink.imageSrc}
                                  alt={drink.name}
                                  title={drink.name}
                                  className="w-14 h-16 rounded-lg object-cover border border-[#EFE5D4] shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#2A0A0B]">
                                    {drink.name}
                                  </p>
                                  <p className="text-xs text-[#6E494A] mt-0.5">{drink.sizeLabel}</p>
                                  <p className="font-mono tabular-nums text-xs font-semibold text-[#781214] mt-0.5">
                                    {formatVnd(drink.price)}
                                  </p>
                                </div>
                              </div>
                              <div
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                  isChosen
                                    ? 'bg-[#781214] border-[#781214] text-white'
                                    : 'border-[#C9B79C]'
                                }`}
                              >
                                {isChosen && <Check className="w-3 h-3" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 8 Ingredient Jars Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {INGREDIENT_JARS.map((jar) => {
                      const count = jarCounts[jar.id] ?? 0;
                      const activePrice =
                        activeLayout.jarSize === 'nho' ? jar.priceSmall : jar.priceLarge;
                      const canAddMore = totalJarsSelected < activeLayout.jarCount;

                      return (
                        <div
                          key={jar.id}
                          className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                            count > 0
                              ? 'bg-[#FFFDF9] border-[#781214]'
                              : 'bg-[#FFFDF9] border-[#E5D8C3]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <MediaFrame
                              src={jar.imageSrc}
                              alt={jar.name}
                              title={jar.name}
                              className="w-16 h-16 rounded-lg object-cover border border-[#EFE5D4] shrink-0"
                            />
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-[#2A0A0B] truncate">
                                {jar.name}
                              </h3>
                              <p className="text-xs text-[#6E494A] mt-0.5">{jarSizeLabel}</p>
                              <p className="font-mono tabular-nums text-xs font-semibold text-[#781214] mt-0.5">
                                {formatVnd(activePrice)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAdjustJar(jar.id, -1)}
                              disabled={count === 0}
                              aria-label={`Giảm ${jar.name}`}
                              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#DFCFAF] bg-[#FAF5EC] text-[#2A0A0B] hover:border-[#781214] disabled:opacity-35 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center font-mono tabular-nums text-sm font-semibold">
                              {count}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustJar(jar.id, 1)}
                              disabled={!canAddMore}
                              aria-label={`Thêm ${jar.name}`}
                              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#781214] text-white hover:bg-[#5A0D0E] disabled:opacity-35 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* BƯỚC 3: SỐ LƯỢNG, TIỀN TẠM TÍNH (ĐÓNG/MỞ), ƯU ĐÃI & XÁC NHẬN ZALO */}
            <div id="builder-step-3" ref={step3Ref} className="scroll-mt-20 space-y-5">
              <div className="p-5 sm:p-6 rounded-xl border border-[#E5D8C3] bg-[#FFFDF9]">
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#2A0A0B]">
                  03. Nhập số lượng & Tiền tạm tính
                </h2>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div>
                    <label
                      htmlFor="box-quantity-input"
                      className="block text-xs font-medium text-[#5A3A3B] mb-1.5"
                    >
                      Số lượng hộp cần đặt
                    </label>
                    <div className="inline-flex items-center border border-[#DFCFAF] rounded-lg bg-[#FAF5EC] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(boxQuantity - 1)}
                        aria-label="Giảm số lượng hộp"
                        className="w-10 h-10 flex items-center justify-center hover:bg-[#EFE5D4] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        id="box-quantity-input"
                        type="number"
                        min={1}
                        max={10000}
                        value={boxQuantity}
                        onChange={(e) => handleQuantityChange(Number(e.target.value))}
                        className="w-20 h-10 text-center font-mono tabular-nums text-sm font-semibold bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(boxQuantity + 1)}
                        aria-label="Tăng số lượng hộp"
                        className="w-10 h-10 flex items-center justify-center hover:bg-[#EFE5D4] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#5A3A3B] mb-1.5">
                      Chọn nhanh mốc số lượng
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[1, 5, 10, 25, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleQuantityChange(preset)}
                          className={`px-3.5 py-2 text-xs font-mono tabular-nums font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            boxQuantity === preset
                              ? 'bg-[#781214] text-white border-[#781214]'
                              : 'bg-[#FAF5EC] text-[#4A2526] border-[#DFCFAF] hover:border-[#781214]'
                          }`}
                        >
                          {preset} hộp
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Inline Estimated Total (collapsed by default with "Chi tiết tính" toggle) */}
                <div className="mt-5 rounded-xl border border-[#DFCFAF] bg-[#FAF5EC] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#6E494A]">
                        Tiền tạm tính ({boxQuantity} hộp)
                      </p>
                      <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
                        <span className="font-mono tabular-nums text-2xl font-bold text-[#781214]">
                          {formatVnd(grandTotal)}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-[#5A3A3B]">
                          (~{formatVnd(unitPriceAfterDiscount)} / hộp)
                        </span>
                      </div>
                      {discountInfo.discountPercent > 0 && (
                        <p className="text-xs font-medium text-[#781214] mt-0.5">
                          Đã áp dụng ưu đãi -{discountInfo.discountPercent}% (tiết kiệm{' '}
                          {formatVnd(discountAmount)})
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      aria-expanded={detailsOpen}
                      onClick={() => setDetailsOpen((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#781214] bg-[#FFFDF9] border border-[#DFCFAF] hover:border-[#781214] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{detailsOpen ? 'Ẩn chi tiết' : 'Chi tiết tính'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          detailsOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {detailsOpen && (
                    <div className="mt-3.5 pt-3.5 border-t border-[#DFCFAF] space-y-2 text-xs sm:text-sm">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[#5A3A3B]">Vỏ bao bì ({activePkg.name})</span>
                        <span className="font-mono tabular-nums font-semibold">
                          {formatVnd(activePkg.price)}
                        </span>
                      </div>

                      {selectedJarLines.length === 0 ? (
                        <p className="text-xs text-[#8C6869] italic">
                          Chưa chọn đủ hũ nguyên liệu ({totalJarsSelected}/{activeLayout.jarCount})
                        </p>
                      ) : (
                        selectedJarLines.map((line) => (
                          <div
                            key={line.jar.id}
                            className="flex items-baseline justify-between gap-3"
                          >
                            <span className="text-[#4A2526]">
                              {line.jar.name} ({jarSizeLabel} ×{line.count})
                            </span>
                            <span className="font-mono tabular-nums font-medium">
                              {formatVnd(line.lineTotal)}
                            </span>
                          </div>
                        ))
                      )}

                      {activeDrinkObj && (
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[#4A2526]">
                            {activeDrinkObj.name} ({activeDrinkObj.sizeLabel})
                          </span>
                          <span className="font-mono tabular-nums font-medium">
                            {formatVnd(activeDrinkObj.price)}
                          </span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-[#EFE5D4] flex items-baseline justify-between gap-3">
                        <span className="text-[#5A3A3B]">Đơn giá 1 hộp (chưa giảm)</span>
                        <span className="font-mono tabular-nums font-semibold">
                          {formatVnd(unitBoxPrice)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[#5A3A3B]">Tạm tính × {boxQuantity} hộp</span>
                        <span className="font-mono tabular-nums font-medium">
                          {formatVnd(subtotalAllBoxes)}
                        </span>
                      </div>
                      {discountInfo.discountPercent > 0 && (
                        <div className="flex items-baseline justify-between gap-3 text-[#781214]">
                          <span className="font-medium">
                            Chiết khấu {discountInfo.discountPercent}%
                          </span>
                          <span className="font-mono tabular-nums font-semibold">
                            -{formatVnd(discountAmount)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Concise 3 Offer Tiers */}
              <div className="p-5 sm:p-6 rounded-xl border border-[#E5D8C3] bg-[#FFFDF9] space-y-3">
                <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#2A0A0B]">
                  Ưu đãi áp dụng theo số lượng
                </h3>

                <div className="divide-y divide-[#EFE5D4] text-sm">
                  {/* Tier 1: >= 5 boxes -> Logo */}
                  <div className="py-3 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#2A0A0B]">
                        <span className="font-mono tabular-nums text-[#781214]">Từ 5 hộp</span> → In
                        logo riêng công ty
                      </p>
                      <p className="text-xs text-[#6E494A] mt-0.5">
                        {discountInfo.canCustomizeLogo
                          ? 'Đã mở quyền in logo riêng (áp dụng cho cả mốc 5, 10 và 25+ hộp).'
                          : `Cần thêm ${5 - boxQuantity} hộp nữa để mở quyền in logo.`}
                      </p>
                    </div>
                    <label
                      className={`inline-flex items-center gap-2 text-xs font-semibold shrink-0 ${
                        discountInfo.canCustomizeLogo
                          ? 'text-[#781214] cursor-pointer'
                          : 'text-[#8C6869] cursor-not-allowed opacity-60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!discountInfo.canCustomizeLogo}
                        checked={effectiveLogo}
                        onChange={(e) => {
                          setWantLogo(e.target.checked);
                          setConfirmed(false);
                        }}
                        className="w-4 h-4 accent-[#781214]"
                      />
                      <span>Yêu cầu in logo</span>
                    </label>
                  </div>

                  {/* Tier 2: >= 10 boxes -> 10% */}
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div>
                      <p className="font-semibold text-[#2A0A0B]">
                        <span className="font-mono tabular-nums text-[#781214]">Từ 10 hộp</span> →
                        Chiết khấu 10%
                      </p>
                      <p className="text-xs text-[#5A3A3B] mt-0.5">
                        {discountInfo.discountPercent === 10
                          ? `Bạn đã được giảm thêm ${formatVnd(Math.round(subtotalAllBoxes * 0.1))} trên ${boxQuantity} hộp này.`
                          : discountInfo.discountPercent === 15
                            ? 'Đã tắt mức 10% để áp dụng mức ưu đãi 15% cao hơn.'
                            : `Khi chọn từ 10 hộp trở lên, bạn sẽ được giảm thêm từ ${formatVnd(Math.round(unitBoxPrice * 10 * 0.1))}.`}
                      </p>
                    </div>
                    {discountInfo.discountPercent === 10 && (
                      <span className="font-mono tabular-nums text-xs font-bold text-[#781214] shrink-0">
                        -{formatVnd(Math.round(subtotalAllBoxes * 0.1))}
                      </span>
                    )}
                  </div>

                  {/* Tier 3: >= 25 boxes -> 15% */}
                  <div className="py-3 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div>
                      <p className="font-semibold text-[#2A0A0B]">
                        <span className="font-mono tabular-nums text-[#781214]">Từ 25 hộp</span> →
                        Ưu đãi 15%
                      </p>
                      <p className="text-xs text-[#5A3A3B] mt-0.5">
                        {discountInfo.discountPercent === 15
                          ? `Bạn đã được giảm thêm ${formatVnd(Math.round(subtotalAllBoxes * 0.15))} trên ${boxQuantity} hộp này.`
                          : `Khi chọn từ 25 hộp trở lên, bạn sẽ được giảm thêm từ ${formatVnd(Math.round(unitBoxPrice * 25 * 0.15))}.`}
                      </p>
                    </div>
                    {discountInfo.discountPercent === 15 && (
                      <span className="font-mono tabular-nums text-xs font-bold text-[#781214] shrink-0">
                        -{formatVnd(Math.round(subtotalAllBoxes * 0.15))}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Final Step Action: Confirm & Open Zalo 1-1 */}
              <div className="p-5 sm:p-6 rounded-xl border border-[#DFCFAF] bg-[#FFFDF9] space-y-3">
                {validationMsg && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2]/60 p-3 rounded-lg"
                  >
                    {validationMsg}
                  </p>
                )}

                {!confirmed ? (
                  <button
                    type="button"
                    onClick={handleConfirmAndPrepareZalo}
                    className="w-full py-3.5 px-4 bg-[#781214] hover:bg-[#5A0D0E] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Xác nhận & Liên hệ Zalo ({formatVnd(grandTotal)})</span>
                  </button>
                ) : (
                  <div className="p-4 rounded-xl border border-[#781214] bg-[#FAF5EC] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#781214]">
                        {copied
                          ? 'Đã sao chép danh sách món vừa thiết kế!'
                          : 'Danh sách món đã sẵn sàng gửi Zalo:'}
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyOnly}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#781214] hover:underline cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                      </button>
                    </div>

                    <pre className="text-[11px] leading-relaxed whitespace-pre-wrap font-sans bg-white p-3 rounded-lg border border-[#E5D8C3] text-[#2A0A0B] max-h-44 overflow-y-auto">
                      {orderSummaryText}
                    </pre>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <a
                        href={ZALO_CONTACTS.primaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 bg-[#781214] hover:bg-[#5A0D0E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Mở Zalo {ZALO_CONTACTS.primaryLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={ZALO_CONTACTS.secondaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 border border-[#781214] text-[#781214] hover:bg-[#781214] hover:text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>Hoặc Zalo {ZALO_CONTACTS.secondaryLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT (Desktop only): Sticky Cost Breakdown & Zalo Confirmation */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 p-6 rounded-xl border border-[#DFCFAF] bg-[#FFFDF9] shadow-sm space-y-5">
            <div>
              <p className="text-xs font-medium text-[#6E494A]">Bảng tính chi phí tạm tính</p>
              <h2 className="font-editorial text-2xl font-semibold text-[#781214] mt-0.5">
                {activePkg.name}
              </h2>
              <p className="text-xs text-[#5A3A3B] mt-1">{activeLayout.label}</p>
            </div>

            <div className="space-y-2.5 text-sm border-y border-[#EFE5D4] py-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[#5A3A3B]">Vỏ bao bì ({activePkg.name})</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatVnd(activePkg.price)}
                </span>
              </div>

              {selectedJarLines.length === 0 ? (
                <p className="text-xs text-[#8C6869] italic">
                  Chưa chọn hũ nguyên liệu bên trong ({totalJarsSelected}/{activeLayout.jarCount})
                </p>
              ) : (
                selectedJarLines.map((line) => (
                  <div
                    key={line.jar.id}
                    className="flex items-baseline justify-between gap-3 text-xs sm:text-sm"
                  >
                    <span className="text-[#4A2526]">
                      {line.jar.name} ({jarSizeLabel} ×{line.count})
                    </span>
                    <span className="font-mono tabular-nums font-medium">
                      {formatVnd(line.lineTotal)}
                    </span>
                  </div>
                ))
              )}

              {activeDrinkObj && (
                <div className="flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[#4A2526]">
                    {activeDrinkObj.name} ({activeDrinkObj.sizeLabel})
                  </span>
                  <span className="font-mono tabular-nums font-medium">
                    {formatVnd(activeDrinkObj.price)}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[#5A3A3B]">Đơn giá 1 hộp (chưa giảm)</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatVnd(unitBoxPrice)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[#5A3A3B]">Số lượng đặt</span>
                <span className="font-mono tabular-nums font-semibold">× {boxQuantity} hộp</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[#5A3A3B]">Tạm tính</span>
                <span className="font-mono tabular-nums font-medium">
                  {formatVnd(subtotalAllBoxes)}
                </span>
              </div>

              {discountInfo.discountPercent > 0 && (
                <div className="flex items-baseline justify-between gap-3 text-[#781214]">
                  <span className="font-medium">
                    Chiết khấu ({discountInfo.discountPercent}%)
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    -{formatVnd(discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex items-baseline justify-between gap-3 text-xs text-[#5A3A3B]">
                <span>In logo công ty</span>
                <span className="font-semibold text-[#2A0A0B]">
                  {discountInfo.canCustomizeLogo
                    ? effectiveLogo
                      ? 'Có (Đã mở quyền)'
                      : 'Không chọn'
                    : 'Chưa đủ 5 hộp'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5D8C3]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-semibold text-[#2A0A0B]">Tổng thanh toán dự kiến</span>
                <span className="font-mono tabular-nums text-2xl font-bold text-[#781214]">
                  {formatVnd(grandTotal)}
                </span>
              </div>
              <p className="text-right font-mono tabular-nums text-xs text-[#6E494A] mt-1">
                Khoảng {formatVnd(unitPriceAfterDiscount)} / hộp sau ưu đãi
              </p>
            </div>

            {validationMsg && (
              <p role="alert" className="text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2]/60 p-3 rounded-lg">
                {validationMsg}
              </p>
            )}

            {!confirmed ? (
              <button
                type="button"
                onClick={handleConfirmAndPrepareZalo}
                className="w-full py-3 px-4 bg-[#781214] hover:bg-[#5A0D0E] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Xác nhận & Liên hệ Zalo</span>
              </button>
            ) : (
              <div className="p-4 rounded-xl border border-[#781214] bg-[#FAF5EC] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#781214]">
                    {copied
                      ? 'Đã sao chép danh sách món vừa phối!'
                      : 'Danh sách món đã sẵn sàng gửi Zalo:'}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyOnly}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#781214] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                  </button>
                </div>

                <pre className="text-[11px] leading-relaxed whitespace-pre-wrap font-sans bg-white p-3 rounded-lg border border-[#E5D8C3] text-[#2A0A0B] max-h-44 overflow-y-auto">
                  {orderSummaryText}
                </pre>

                <div className="space-y-2">
                  <a
                    href={ZALO_CONTACTS.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 bg-[#781214] hover:bg-[#5A0D0E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Mở Zalo {ZALO_CONTACTS.primaryLabel} để gửi ngay</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={ZALO_CONTACTS.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-4 border border-[#781214] text-[#781214] hover:bg-[#781214] hover:text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Hoặc nhắn Zalo {ZALO_CONTACTS.secondaryLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
