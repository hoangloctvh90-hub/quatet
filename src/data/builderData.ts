export type JarSize = 'nho' | 'lon';
export type DrinkOptionId = 'ruou_mo_nho' | 'ruou_mo_lon' | 'tra_hoa_hong';

export interface PackagingLayout {
  id: string;
  label: string;
  jarSize: JarSize;
  jarCount: number;
  allowedDrinks: DrinkOptionId[];
  drinkRequired: boolean;
}

export interface PackagingItem {
  id: string;
  name: string;
  price: number;
  capacitySummary: string;
  imageSrc: string;
  layouts: PackagingLayout[];
}

export interface IngredientJar {
  id: string;
  name: string;
  priceSmall: number;
  priceLarge: number;
  imageSrc: string;
}

export interface DrinkOption {
  id: DrinkOptionId;
  name: string;
  sizeLabel: string;
  price: number;
  imageSrc: string;
  note?: string;
}

export const PACKAGING_OPTIONS: PackagingItem[] = [
  {
    id: 'dang_nep_viet',
    name: 'Dáng Nếp Việt',
    price: 200000,
    capacitySummary: 'Chọn 3 hũ nhỏ + 1 chai rượu nhỏ hoặc 4 hũ nhỏ',
    imageSrc: '/assets/builder/pkg_nep_viet.jpg',
    layouts: [
      {
        id: 'nep_viet_3_1',
        label: '3 hũ nhỏ + 1 rượu mơ nhỏ',
        jarSize: 'nho',
        jarCount: 3,
        allowedDrinks: ['ruou_mo_nho'],
        drinkRequired: true,
      },
      {
        id: 'nep_viet_4_0',
        label: '4 hũ nhỏ (không rượu)',
        jarSize: 'nho',
        jarCount: 4,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_nep_xua',
    name: 'Dáng Nếp Xưa',
    price: 150000,
    capacitySummary: 'Chọn 3 hũ nhỏ',
    imageSrc: '/assets/builder/pkg_nep_xua.jpg',
    layouts: [
      {
        id: 'nep_xua_3',
        label: '3 hũ nhỏ',
        jarSize: 'nho',
        jarCount: 3,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_phu_quy',
    name: 'Dáng Phú Quý',
    price: 150000,
    capacitySummary: 'Chọn 3 hũ lớn',
    imageSrc: '/assets/builder/pkg_phu_quy.jpg',
    layouts: [
      {
        id: 'phu_quy_3',
        label: '3 hũ lớn',
        jarSize: 'lon',
        jarCount: 3,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_cat_tuong',
    name: 'Dáng Cát Tường',
    price: 150000,
    capacitySummary: 'Chọn 3 hũ nhỏ',
    imageSrc: '/assets/builder/pkg_cat_tuong.jpg',
    layouts: [
      {
        id: 'cat_tuong_3',
        label: '3 hũ nhỏ',
        jarSize: 'nho',
        jarCount: 3,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_gam_xua',
    name: 'Dáng Gấm Xưa',
    price: 200000,
    capacitySummary: 'Chọn 4 hũ lớn + 1 rượu mơ nhỏ hoặc trà hoa hồng',
    imageSrc: '/assets/builder/pkg_gam_xua.jpg',
    layouts: [
      {
        id: 'gam_xua_4_1',
        label: '4 hũ lớn + 1 rượu mơ nhỏ hoặc trà hoa hồng',
        jarSize: 'lon',
        jarCount: 4,
        allowedDrinks: ['ruou_mo_nho', 'tra_hoa_hong'],
        drinkRequired: true,
      },
    ],
  },
  {
    id: 'dang_gam_hoa',
    name: 'Dáng Gấm Hoa',
    price: 200000,
    capacitySummary: 'Chọn 6 hũ lớn',
    imageSrc: '/assets/builder/pkg_gam_hoa.jpg',
    layouts: [
      {
        id: 'gam_hoa_6',
        label: '6 hũ lớn',
        jarSize: 'lon',
        jarCount: 6,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_lua_la',
    name: 'Dáng Lụa Là',
    price: 250000,
    capacitySummary: 'Chọn 8 hũ lớn hoặc 6 hũ lớn + 1 rượu lớn',
    imageSrc: '/assets/builder/pkg_lua_la.jpg',
    layouts: [
      {
        id: 'lua_la_8_0',
        label: '8 hũ lớn (không rượu)',
        jarSize: 'lon',
        jarCount: 8,
        allowedDrinks: [],
        drinkRequired: false,
      },
      {
        id: 'lua_la_6_1',
        label: '6 hũ lớn + 1 rượu mơ lớn',
        jarSize: 'lon',
        jarCount: 6,
        allowedDrinks: ['ruou_mo_lon'],
        drinkRequired: true,
      },
    ],
  },
  {
    id: 'dang_gam_lua',
    name: 'Dáng Gấm Lụa',
    price: 250000,
    capacitySummary: 'Chọn 8 hũ lớn hoặc 6 hũ lớn + 1 rượu lớn',
    imageSrc: '/assets/builder/pkg_gam_lua.jpg',
    layouts: [
      {
        id: 'gam_lua_8_0',
        label: '8 hũ lớn (không rượu)',
        jarSize: 'lon',
        jarCount: 8,
        allowedDrinks: [],
        drinkRequired: false,
      },
      {
        id: 'gam_lua_6_1',
        label: '6 hũ lớn + 1 rượu mơ lớn',
        jarSize: 'lon',
        jarCount: 6,
        allowedDrinks: ['ruou_mo_lon'],
        drinkRequired: true,
      },
    ],
  },
  {
    id: 'dang_sac_huong_xuan',
    name: 'Dáng Sắc Hương Xuân',
    price: 350000,
    capacitySummary: 'Chọn 5 hũ lớn + 1 rượu lớn',
    imageSrc: '/assets/builder/pkg_sac_huong_xuan.jpg',
    layouts: [
      {
        id: 'sac_huong_xuan_5_1',
        label: '5 hũ lớn + 1 rượu mơ lớn',
        jarSize: 'lon',
        jarCount: 5,
        allowedDrinks: ['ruou_mo_lon'],
        drinkRequired: true,
      },
    ],
  },
];

export const INGREDIENT_JARS: IngredientJar[] = [
  {
    id: 'macca',
    name: 'Macca Úc',
    priceSmall: 100000,
    priceLarge: 200000,
    imageSrc: '/assets/builder/ing_macca.jpg',
  },
  {
    id: 'kho_heo',
    name: 'Khô heo cháy tỏi',
    priceSmall: 90000,
    priceLarge: 120000,
    imageSrc: '/assets/builder/ing_kho_heo.jpg',
  },
  {
    id: 'kho_ga',
    name: 'Khô gà lá chanh',
    priceSmall: 90000,
    priceLarge: 120000,
    imageSrc: '/assets/builder/ing_kho_ga.jpg',
  },
  {
    id: 'mut_gung',
    name: 'Mứt gừng Huế',
    priceSmall: 70000,
    priceLarge: 90000,
    imageSrc: '/assets/builder/ing_mut_gung.jpg',
  },
  {
    id: 'cha_la',
    name: 'Chà là sấy dẻo',
    priceSmall: 70000,
    priceLarge: 90000,
    imageSrc: '/assets/builder/ing_cha_la.jpg',
  },
  {
    id: 'hat_dieu',
    name: 'Hạt điều lụa',
    priceSmall: 100000,
    priceLarge: 150000,
    imageSrc: '/assets/builder/ing_hat_dieu.jpg',
  },
  {
    id: 'xoai_say',
    name: 'Xoài sấy dẻo',
    priceSmall: 70000,
    priceLarge: 90000,
    imageSrc: '/assets/builder/ing_xoai_say.jpg',
  },
  {
    id: 'kiwi_say',
    name: 'Kiwi sấy dẻo',
    priceSmall: 90000,
    priceLarge: 120000,
    imageSrc: '/assets/builder/ing_kiwi_say.jpg',
  },
];

export const DRINK_OPTIONS: Record<DrinkOptionId, DrinkOption> = {
  ruou_mo_nho: {
    id: 'ruou_mo_nho',
    name: 'Rượu mơ má đào',
    sizeLabel: 'Chai nhỏ',
    price: 150000,
    imageSrc: '/assets/builder/ing_ruou_mo.jpg',
  },
  ruou_mo_lon: {
    id: 'ruou_mo_lon',
    name: 'Rượu mơ má đào',
    sizeLabel: 'Chai lớn',
    price: 200000,
    imageSrc: '/assets/builder/ing_ruou_mo.jpg',
  },
  tra_hoa_hong: {
    id: 'tra_hoa_hong',
    name: 'Trà hoa hồng',
    sizeLabel: '1 giá · Riêng cho Dáng Gấm Xưa',
    price: 120000,
    imageSrc: '/assets/builder/ing_tra_hoa_hong.jpg',
    note: 'Chỉ áp dụng với phần quà có kèm trà hoa hồng',
  },
};

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export interface DiscountTierInfo {
  canCustomizeLogo: boolean;
  discountPercent: 0 | 10 | 15;
  tierLabel: string;
}

export function getDiscountTier(boxQuantity: number): DiscountTierInfo {
  const safeQty = Math.max(1, Math.floor(boxQuantity));
  const canCustomizeLogo = safeQty >= 5;

  if (safeQty >= 50) {
    return {
      canCustomizeLogo,
      discountPercent: 15,
      tierLabel: 'Chiết khấu 15% (áp dụng từ 50 hộp, thay thế mức 10%)',
    };
  }
  if (safeQty >= 10) {
    return {
      canCustomizeLogo,
      discountPercent: 10,
      tierLabel: 'Chiết khấu 10% (áp dụng từ 10 hộp)',
    };
  }
  return {
    canCustomizeLogo,
    discountPercent: 0,
    tierLabel: 'Chưa áp dụng chiết khấu (từ 10 hộp giảm 10%, từ 50 hộp giảm 15%)',
  };
}
