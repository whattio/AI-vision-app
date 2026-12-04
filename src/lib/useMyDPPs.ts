import { useState, useEffect } from 'react';

export interface SavedDPP {
  id: string; // unique identifier (e.g. url or url+serial)
  type: 'MODEL' | 'UNIT';
  title: string;
  url: string; // For MODEL this is the base url, for UNIT this is the url with ?SN=
  baseModelUrl?: string; // Original scanned url
  serialNumber?: string;
  company?: string;
  image?: string;
  sku?: string;
  category: 'wishlist' | 'owned';
  savedAt: number;
}

const PRIMARY_STORAGE_KEY = 'my_product_passports_wallet';
const LEGACY_STORAGE_KEY = 'whattio_mydpps';

export function useMyDPPs() {
  const [items, setItems] = useState<SavedDPP[]>(() => {
    try {
      const stored = localStorage.getItem(PRIMARY_STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to parse MyDPPs from local storage", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(PRIMARY_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const saveItem = (item: SavedDPP) => {
    setItems(prev => {
      const filtered = prev.filter(i => i.id !== item.id);
      return [item, ...filtered]; // Add to top of local wallet
    });

    // Optional background mapping persistence if server is running
    if (item.sku && item.baseModelUrl && !item.baseModelUrl.includes('demo-model')) {
      let idType = 'INTERNAL';
      if (/^\d{8,14}$/.test(item.sku)) idType = 'GTIN';
      else if (/^B0[A-Z0-9]{8}$/i.test(item.sku) || /^X00[A-Z0-9]{7}$/i.test(item.sku)) idType = 'ASIN';

      if (idType !== 'INTERNAL') {
        fetch('/api/mappings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            raw_identifier: item.sku,
            identifier_type: idType,
            target_dpp_url: item.baseModelUrl,
            product_name: item.title,
            brand: item.company,
            source: 'LOCAL_WALLET_USER'
          })
        }).catch(() => {}); // Fire and forget
      }
    }
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const isSaved = (id: string) => {
    return items.some(i => i.id === id);
  };
  
  const getItem = (id: string) => {
    return items.find(i => i.id === id);
  };

  const exportWalletJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `my-product-passports-wallet-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importWalletJson = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        setItems(parsed);
        return { success: true, count: parsed.length };
      }
      return { success: false, error: "Invalid backup format. Expected an array of saved DPPs." };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const clearWallet = () => {
    setItems([]);
  };

  const wishlist = items.filter(i => i.category === 'wishlist');
  const owned = items.filter(i => i.category === 'owned');

  return {
    items,
    wishlist,
    owned,
    saveItem,
    removeItem,
    isSaved,
    getItem,
    exportWalletJson,
    importWalletJson,
    clearWallet
  };
}
