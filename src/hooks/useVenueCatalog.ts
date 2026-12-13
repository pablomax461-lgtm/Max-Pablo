import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  DINING_OFFERINGS,
  DiningCategoryItem,
  NIGHTLIFE_PROGRAMMING,
  NightlifeScheduleItem,
  ROOM_TIERS,
  RoomTier,
  VENUE_INFO,
} from '../data/venueData';
import { BOOTSTRAPPED_OWNER_EMAIL, db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface LiveVenueSettings {
  name: string;
  shortTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  addressLine: string;
  landmarkLine: string;
  hoursSummary: string;
  primaryPhoneDisplay: string;
  secondaryPhoneDisplay: string;
  googleRating: string;
  googleReviewCount: string;
  primaryOwnerEmail: string;
}

export interface LiveDiningItem extends DiningCategoryItem {
  priceKes?: number;
  available: boolean;
}

export interface LiveNightlifeEvent extends NightlifeScheduleItem {
  active: boolean;
}

export interface LiveRoomTier extends RoomTier {
  nightlyRateKes: number;
  availableRooms: number;
}

export const DEFAULT_VENUE_SETTINGS: LiveVenueSettings = {
  name: VENUE_INFO.name,
  shortTagline: VENUE_INFO.shortTagline,
  heroTitle: 'Natural Fresh Dining, 3rd Floor Skybar & Villas',
  heroSubtitle:
    'Karibu Red Square Villas. Set along Kangundo Road toward Njiru, we bring together charcoal-grilled nyama choma, family-friendly dining, rooftop nights, and comfortable guest accommodation under one welcoming roof.',
  addressLine: VENUE_INFO.addressLine,
  landmarkLine: VENUE_INFO.landmarkLine,
  hoursSummary: VENUE_INFO.hoursSummary,
  primaryPhoneDisplay: VENUE_INFO.primaryPhoneDisplay,
  secondaryPhoneDisplay: VENUE_INFO.secondaryPhoneDisplay,
  googleRating: VENUE_INFO.googleRating,
  googleReviewCount: VENUE_INFO.googleReviewCount,
  primaryOwnerEmail: BOOTSTRAPPED_OWNER_EMAIL,
};

export const DEFAULT_DINING_ITEMS: LiveDiningItem[] = DINING_OFFERINGS.map((item) => ({
  ...item,
  available: true,
}));

export const DEFAULT_NIGHTLIFE_EVENTS: LiveNightlifeEvent[] = NIGHTLIFE_PROGRAMMING.map((ev) => ({
  ...ev,
  active: true,
}));

export const DEFAULT_ROOM_TIERS: LiveRoomTier[] = ROOM_TIERS.map((room, index) => ({
  ...room,
  nightlyRateKes: index === 0 ? 3500 : index === 1 ? 5000 : 6500,
  availableRooms: index === 0 ? 8 : index === 1 ? 4 : 3,
}));

export function useVenueCatalog() {
  const [settings, setSettings] = useState<LiveVenueSettings>(DEFAULT_VENUE_SETTINGS);
  const [diningItems, setDiningItems] = useState<LiveDiningItem[]>(DEFAULT_DINING_ITEMS);
  const [nightlifeEvents, setNightlifeEvents] = useState<LiveNightlifeEvent[]>(
    DEFAULT_NIGHTLIFE_EVENTS
  );
  const [roomTiers, setRoomTiers] = useState<LiveRoomTier[]>(DEFAULT_ROOM_TIERS);
  const [loading, setLoading] = useState(true);
  const [isDatabaseInitialized, setIsDatabaseInitialized] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsSnap, diningSnap, nightlifeSnap, roomsSnap] = await Promise.all([
        getDoc(doc(db, 'venueSettings', 'main')),
        getDocs(query(collection(db, 'diningItems'), limit(50))),
        getDocs(query(collection(db, 'nightlifeEvents'), limit(50))),
        getDocs(query(collection(db, 'roomTiers'), limit(30))),
      ]);

      const hasSettings = settingsSnap.exists();
      if (hasSettings) {
        const d = settingsSnap.data();
        setSettings({
          name: String(d.name || DEFAULT_VENUE_SETTINGS.name),
          shortTagline: String(d.shortTagline || DEFAULT_VENUE_SETTINGS.shortTagline),
          heroTitle: String(d.heroTitle || DEFAULT_VENUE_SETTINGS.heroTitle),
          heroSubtitle: String(d.heroSubtitle || DEFAULT_VENUE_SETTINGS.heroSubtitle),
          addressLine: String(d.addressLine || DEFAULT_VENUE_SETTINGS.addressLine),
          landmarkLine: String(d.landmarkLine || DEFAULT_VENUE_SETTINGS.landmarkLine),
          hoursSummary: String(d.hoursSummary || DEFAULT_VENUE_SETTINGS.hoursSummary),
          primaryPhoneDisplay: String(
            d.primaryPhoneDisplay || DEFAULT_VENUE_SETTINGS.primaryPhoneDisplay
          ),
          secondaryPhoneDisplay: String(
            d.secondaryPhoneDisplay || DEFAULT_VENUE_SETTINGS.secondaryPhoneDisplay
          ),
          googleRating: String(d.googleRating || DEFAULT_VENUE_SETTINGS.googleRating),
          googleReviewCount: String(
            d.googleReviewCount || DEFAULT_VENUE_SETTINGS.googleReviewCount
          ),
          primaryOwnerEmail: String(
            d.primaryOwnerEmail || DEFAULT_VENUE_SETTINGS.primaryOwnerEmail
          ),
        });
      }

      if (!diningSnap.empty) {
        setDiningItems(
          diningSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              category: (d.category as LiveDiningItem['category']) || 'choma',
              categoryLabel: String(d.categoryLabel || ''),
              description: String(d.description || ''),
              servingNote: String(d.servingNote || ''),
              priceKes: typeof d.priceKes === 'number' ? d.priceKes : undefined,
              available: d.available !== false,
            };
          })
        );
      }

      if (!nightlifeSnap.empty) {
        setNightlifeEvents(
          nightlifeSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title || ''),
              tag: (d.tag as LiveNightlifeEvent['tag']) || 'rhumba',
              tagLabel: String(d.tagLabel || ''),
              cadence: String(d.cadence || ''),
              description: String(d.description || ''),
              space: String(d.space || ''),
              active: d.active !== false,
            };
          })
        );
      }

      if (!roomsSnap.empty) {
        setRoomTiers(
          roomsSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              occupancy: String(d.occupancy || ''),
              nightlyRateKes: typeof d.nightlyRateKes === 'number' ? d.nightlyRateKes : 3500,
              availableRooms: typeof d.availableRooms === 'number' ? d.availableRooms : 1,
              highlights: Array.isArray(d.highlights)
                ? d.highlights.map((h) => String(h))
                : ['Free Wi-Fi'],
              description: String(d.description || ''),
              checkInNote: String(d.checkInNote || ''),
            };
          })
        );
      }

      setIsDatabaseInitialized(
        hasSettings || !diningSnap.empty || !nightlifeSnap.empty || !roomsSnap.empty
      );
    } catch (error) {
      // Public site gracefully falls back to bundled Red Square Villas defaults on transient read errors
      console.warn('Using local venue defaults:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const seedInitialCatalog = useCallback(
    async (adminEmail: string) => {
      const batch = writeBatch(db);
      const now = serverTimestamp();

      batch.set(doc(db, 'venueSettings', 'main'), {
        ...DEFAULT_VENUE_SETTINGS,
        primaryOwnerEmail: DEFAULT_VENUE_SETTINGS.primaryOwnerEmail,
        updatedBy: adminEmail,
        updatedAt: now,
      });

      for (const item of DEFAULT_DINING_ITEMS) {
        batch.set(doc(db, 'diningItems', item.id), {
          name: item.name,
          category: item.category,
          categoryLabel: item.categoryLabel,
          description: item.description,
          servingNote: item.servingNote,
          available: item.available,
          createdAt: now,
          updatedAt: now,
        });
      }

      for (const ev of DEFAULT_NIGHTLIFE_EVENTS) {
        batch.set(doc(db, 'nightlifeEvents', ev.id), {
          title: ev.title,
          tag: ev.tag,
          tagLabel: ev.tagLabel,
          cadence: ev.cadence,
          description: ev.description,
          space: ev.space,
          active: ev.active,
          createdAt: now,
          updatedAt: now,
        });
      }

      for (const room of DEFAULT_ROOM_TIERS) {
        batch.set(doc(db, 'roomTiers', room.id), {
          name: room.name,
          occupancy: room.occupancy,
          nightlyRateKes: room.nightlyRateKes,
          availableRooms: room.availableRooms,
          highlights: room.highlights,
          description: room.description,
          checkInNote: room.checkInNote,
          createdAt: now,
          updatedAt: now,
        });
      }

      try {
        await batch.commit();
        await loadCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'venueSettings/main');
      }
    },
    [loadCatalog]
  );

  return {
    settings,
    diningItems,
    nightlifeEvents,
    roomTiers,
    loading,
    isDatabaseInitialized,
    refreshCatalog: loadCatalog,
    seedInitialCatalog,
  };
}
