import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  CustomProductPayload,
  DishCategory,
  QuoteLineItem,
  QuoteRequestPayload,
  RegionId,
  SavedQuote,
  StoredCustomProduct,
} from './src/types/index.js';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'vmi-store.json');

const VALID_REGION_IDS = new Set<RegionId>([
  'aosta-valley',
  'piedmont',
  'liguria',
  'lombardy',
  'trentino-south-tyrol',
  'veneto',
  'friuli-venezia-giulia',
  'emilia-romagna',
  'tuscany',
  'umbria',
  'marche',
  'lazio',
  'abruzzo',
  'molise',
  'campania',
  'apulia',
  'basilicata',
  'calabria',
  'sicily',
  'sardinia',
]);

const VALID_CATEGORIES = new Set<DishCategory>([
  'Primo',
  'Secondo',
  'Piatto Unico',
  'Antipasto / Lievitato',
  'Latticini',
  'Dolce',
]);

interface StoreData {
  customProducts: StoredCustomProduct[];
  quotes: SavedQuote[];
}

const DEFAULT_STORE: StoreData = {
  customProducts: [],
  quotes: [],
};

let writeLock: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
    };
  } catch {
    await fs.writeFile(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf-8');
    return { customProducts: [], quotes: [] };
  }
}

function withStoreUpdate<T>(updater: (store: StoreData) => Promise<{ store: StoreData; result: T }> | { store: StoreData; result: T }): Promise<T> {
  const next = writeLock.then(async () => {
    const current = await ensureStoreFile();
    const { store, result } = await updater(current);
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
    return result;
  });
  writeLock = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

async function startServer() {
  await ensureStoreFile();

  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // GET all custom typical products
  app.get('/api/products', async (_req: Request, res: Response) => {
    try {
      const store = await ensureStoreFile();
      res.json({ products: store.customProducts });
    } catch {
      res.status(500).json({ error: 'Impossibile leggere i prodotti tipici dal server.' });
    }
  });

  // POST insert a new typical product / regional dish
  app.post('/api/products', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<CustomProductPayload>;
      const regionId = body.regionId;
      const name = cleanText(body.name, 120);
      const category = body.category;
      const description = cleanText(body.description, 500);
      const season = cleanText(body.season, 80) || 'Tutto l’anno';
      const priceNum = Number(body.price);

      if (!regionId || !VALID_REGION_IDS.has(regionId)) {
        res.status(400).json({ error: 'Regione non valida.' });
        return;
      }
      if (!name || name.length < 2) {
        res.status(400).json({ error: 'Inserisci il nome del prodotto o piatto tipico.' });
        return;
      }
      if (!category || !VALID_CATEGORIES.has(category)) {
        res.status(400).json({ error: 'Categoria del prodotto non valida.' });
        return;
      }
      if (!description || description.length < 5) {
        res.status(400).json({ error: 'Inserisci una breve descrizione del prodotto tipico.' });
        return;
      }
      if (!Number.isFinite(priceNum) || priceNum < 1 || priceNum > 500) {
        res.status(400).json({ error: 'Prezzo indicativo non valido (1–500 €).' });
        return;
      }

      if (!Array.isArray(body.localIngredients) || body.localIngredients.length === 0) {
        res.status(400).json({ error: 'Inserisci almeno un ingrediente locale certificato.' });
        return;
      }

      const cleanIngredients = body.localIngredients
        .slice(0, 12)
        .map((ing) => ({
          name: cleanText(ing?.name, 100),
          origin: cleanText(ing?.origin, 140),
          certification: cleanText(ing?.certification, 30) || undefined,
        }))
        .filter((ing) => ing.name.length > 0 && ing.origin.length > 0);

      if (cleanIngredients.length === 0) {
        res.status(400).json({ error: 'Ogni ingrediente deve specificare nome e provenienza locale.' });
        return;
      }

      const restaurantIds = Array.isArray(body.restaurantIds)
        ? body.restaurantIds.map((id) => cleanText(id, 60)).filter(Boolean).slice(0, 20)
        : [];

      const created: StoredCustomProduct = {
        id: `custom-${regionId}-${Date.now()}`,
        regionId,
        name,
        category,
        description,
        season,
        price: roundMoney(priceNum),
        localIngredients: cleanIngredients,
        restaurantIds,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };

      await withStoreUpdate((store) => ({
        store: {
          ...store,
          customProducts: [created, ...store.customProducts],
        },
        result: created,
      }));

      res.status(201).json({ product: created });
    } catch {
      res.status(500).json({ error: 'Errore durante il salvataggio del prodotto tipico.' });
    }
  });

  // DELETE custom typical product
  app.delete('/api/products/:id', async (req: Request, res: Response) => {
    try {
      const id = cleanText(req.params.id, 100);
      if (!id || !id.startsWith('custom-')) {
        res.status(400).json({ error: 'ID prodotto non valido.' });
        return;
      }
      const deleted = await withStoreUpdate((store) => {
        const exists = store.customProducts.some((p) => p.id === id);
        return {
          store: {
            ...store,
            customProducts: store.customProducts.filter((p) => p.id !== id),
          },
          result: exists,
        };
      });

      if (!deleted) {
        res.status(404).json({ error: 'Prodotto non trovato.' });
        return;
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Errore durante la rimozione del prodotto.' });
    }
  });

  // GET all saved quote requests
  app.get('/api/quotes', async (_req: Request, res: Response) => {
    try {
      const store = await ensureStoreFile();
      res.json({ quotes: store.quotes });
    } catch {
      res.status(500).json({ error: 'Impossibile leggere i preventivi dal server.' });
    }
  });

  // POST create itemized quote request (dishes, local wine list, water, coperto)
  app.post('/api/quotes', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<QuoteRequestPayload>;
      const regionId = body.regionId;
      const restaurantId = cleanText(body.restaurantId, 80);
      const restaurantName = cleanText(body.restaurantName, 140);
      const regionName = cleanText(body.regionName, 80);
      const customerName = cleanText(body.customerName, 120);
      const customerEmail = cleanText(body.customerEmail, 140);
      const customerPhone = cleanText(body.customerPhone, 40);
      const eventDate = cleanText(body.eventDate, 20);
      const eventTime = cleanText(body.eventTime, 10) || '20:00';
      const notes = cleanText(body.notes, 500);

      const guests = Math.floor(Number(body.guests));
      const copertoUnitPrice = roundMoney(Number(body.copertoUnitPrice));
      const waterBottles = Math.floor(Number(body.waterBottles));
      const waterUnitPrice = roundMoney(Number(body.waterUnitPrice));

      const allowedWaterTypes = new Set([
        'Naturale Locale',
        'Frizzante Locale',
        'Mista Naturale e Frizzante',
      ]);
      const waterType =
        typeof body.waterType === 'string' && allowedWaterTypes.has(body.waterType)
          ? body.waterType
          : 'Naturale Locale';

      if (!regionId || !VALID_REGION_IDS.has(regionId)) {
        res.status(400).json({ error: 'Regione non valida.' });
        return;
      }
      if (!restaurantId || !restaurantName) {
        res.status(400).json({ error: 'Seleziona un ristorante aderente.' });
        return;
      }
      if (!customerName || !customerEmail.includes('@')) {
        res.status(400).json({ error: 'Inserisci nominativo ed email validi.' });
        return;
      }
      if (!eventDate) {
        res.status(400).json({ error: 'Seleziona una data per il preventivo.' });
        return;
      }
      if (!Number.isFinite(guests) || guests < 1 || guests > 200) {
        res.status(400).json({ error: 'Numero coperti non valido (1–200).' });
        return;
      }
      if (!Number.isFinite(copertoUnitPrice) || copertoUnitPrice < 0 || copertoUnitPrice > 25) {
        res.status(400).json({ error: 'Costo coperto non valido.' });
        return;
      }
      if (!Number.isFinite(waterBottles) || waterBottles < 0 || waterBottles > 200) {
        res.status(400).json({ error: 'Numero bottiglie acqua non valido.' });
        return;
      }
      if (!Number.isFinite(waterUnitPrice) || waterUnitPrice < 0 || waterUnitPrice > 20) {
        res.status(400).json({ error: 'Prezzo acqua non valido.' });
        return;
      }

      const rawDishes = Array.isArray(body.dishItems) ? body.dishItems : [];
      const dishItems: QuoteLineItem[] = rawDishes
        .slice(0, 40)
        .map((item) => {
          const quantity = Math.floor(Number(item?.quantity));
          const unitPrice = roundMoney(Number(item?.unitPrice));
          const name = cleanText(item?.name, 140);
          const id = cleanText(item?.id, 80);
          if (!id || !name || !Number.isFinite(quantity) || quantity < 1 || quantity > 200 || !Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 500) {
            return null;
          }
          return {
            id,
            name,
            unitPrice,
            quantity,
            lineTotal: roundMoney(unitPrice * quantity),
          };
        })
        .filter((x): x is QuoteLineItem => x !== null);

      const rawWines = Array.isArray(body.wineItems) ? body.wineItems : [];
      const wineItems: QuoteLineItem[] = rawWines
        .slice(0, 30)
        .map((item): QuoteLineItem | null => {
          const quantity = Math.floor(Number(item?.quantity));
          const unitPrice = roundMoney(Number(item?.unitPrice));
          const name = cleanText(item?.name, 140);
          const id = cleanText(item?.id, 80);
          const detail = cleanText(item?.servingUnit, 60) || 'Bottiglia 75cl';
          if (!id || !name || !Number.isFinite(quantity) || quantity < 1 || quantity > 200 || !Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 1000) {
            return null;
          }
          return {
            id,
            name,
            unitPrice,
            quantity,
            lineTotal: roundMoney(unitPrice * quantity),
            detail,
          };
        })
        .filter((x): x is QuoteLineItem => x !== null);

      if (dishItems.length === 0 && wineItems.length === 0) {
        res.status(400).json({ error: 'Seleziona almeno un piatto tipico o una bottiglia dalla carta dei vini locali.' });
        return;
      }

      const dishesTotal = roundMoney(dishItems.reduce((sum, d) => sum + d.lineTotal, 0));
      const winesTotal = roundMoney(wineItems.reduce((sum, w) => sum + w.lineTotal, 0));
      const waterTotal = roundMoney(waterBottles * waterUnitPrice);
      const copertoTotal = roundMoney(guests * copertoUnitPrice);
      const totalAmount = roundMoney(dishesTotal + winesTotal + waterTotal + copertoTotal);

      const savedQuote: SavedQuote = {
        quoteCode: `PRV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: new Date().toISOString(),
        status: 'Ricevuto dal Locale',
        restaurantId,
        restaurantName,
        regionId,
        regionName: regionName || regionId,
        customerName,
        customerEmail,
        customerPhone,
        eventDate,
        eventTime,
        guests,
        copertoUnitPrice,
        copertoTotal,
        waterBottles,
        waterUnitPrice,
        waterType,
        waterTotal,
        dishItems,
        dishesTotal,
        wineItems,
        winesTotal,
        totalAmount,
        notes,
      };

      await withStoreUpdate((store) => ({
        store: {
          ...store,
          quotes: [savedQuote, ...store.quotes],
        },
        result: savedQuote,
      }));

      res.status(201).json({ quote: savedQuote });
    } catch {
      res.status(500).json({ error: 'Errore durante la registrazione del preventivo.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`il vero mangiare Italiano server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
