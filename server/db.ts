import { eq, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, requests, InsertRequest, Request, RequestStatus } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<{ role?: string | null }> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return { role: undefined };
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else {
      // Prüfe ob bereits Admin-Benutzer existieren
      const existingAdmins = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
      if (existingAdmins.length === 0) {
        // Kein Admin vorhanden -> dieser Benutzer wird Admin
        values.role = 'admin';
        updateSet.role = 'admin';
      }
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });

    // Return the role that was set
    return { role: values.role };
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ==================== REQUEST QUERIES ====================

export interface CreateRequestData {
  services: string[];
  cleaningDetails?: object;
  gardenDetails?: object;
  clearanceDetails?: object;
  postalCode: string;
  city: string;
  timeFrame: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  additionalNotes?: string;
  photoUrls?: string[];
}

export async function createRequest(data: CreateRequestData): Promise<number | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create request: database not available");
    return null;
  }

  try {
    const result = await db.insert(requests).values({
      services: JSON.stringify(data.services),
      cleaningDetails: data.cleaningDetails ? JSON.stringify(data.cleaningDetails) : null,
      gardenDetails: data.gardenDetails ? JSON.stringify(data.gardenDetails) : null,
      clearanceDetails: data.clearanceDetails ? JSON.stringify(data.clearanceDetails) : null,
      postalCode: data.postalCode,
      city: data.city,
      timeFrame: data.timeFrame,
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone || null,
      additionalNotes: data.additionalNotes || null,
      photoUrls: data.photoUrls ? JSON.stringify(data.photoUrls) : null,
      status: "neu",
      statusChangedAt: new Date(),
    });
    
    // Drizzle MySQL insert returns the inserted row with id
    const insertId = (result as any).insertId || (result as any)[0]?.id;
    return insertId || null;
  } catch (error) {
    console.error("[Database] Failed to create request:", error);
    throw error;
  }
}

export async function getAllRequests(statusFilter?: RequestStatus): Promise<Request[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get requests: database not available");
    return [];
  }

  try {
    if (statusFilter) {
      return await db.select().from(requests)
        .where(eq(requests.status, statusFilter))
        .orderBy(desc(requests.createdAt));
    }
    return await db.select().from(requests).orderBy(desc(requests.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get requests:", error);
    return [];
  }
}

export async function getRequestById(id: number): Promise<Request | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get request: database not available");
    return null;
  }

  try {
    const result = await db.select().from(requests).where(eq(requests.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get request:", error);
    return null;
  }
}

export async function updateRequestStatus(
  id: number, 
  status: RequestStatus
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update request: database not available");
    return false;
  }

  try {
    await db.update(requests)
      .set({ 
        status, 
        statusChangedAt: new Date() 
      })
      .where(eq(requests.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update request status:", error);
    return false;
  }
}

export async function updateRequestNote(
  id: number, 
  internalNote: string
): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update request: database not available");
    return false;
  }

  try {
    await db.update(requests)
      .set({ internalNote })
      .where(eq(requests.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update request note:", error);
    return false;
  }
}

export async function markFollowUpSent(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.update(requests)
      .set({ followUpSentAt: new Date() })
      .where(eq(requests.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to mark follow-up sent:", error);
    return false;
  }
}

export async function markReviewRequestSent(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.update(requests)
      .set({ reviewRequestSentAt: new Date() })
      .where(eq(requests.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to mark review request sent:", error);
    return false;
  }
}

// Get requests that need follow-up (status "angebot_gesendet" for more than 48 hours)
export async function getRequestsNeedingFollowUp(): Promise<Request[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
    
    const result = await db.select().from(requests)
      .where(
        sql`${requests.status} = 'angebot_gesendet' 
            AND ${requests.statusChangedAt} < ${fortyEightHoursAgo}
            AND ${requests.followUpSentAt} IS NULL`
      );
    return result;
  } catch (error) {
    console.error("[Database] Failed to get requests needing follow-up:", error);
    return [];
  }
}

// Get request statistics
export async function getRequestStats(): Promise<Record<RequestStatus, number>> {
  const db = await getDb();
  const defaultStats: Record<RequestStatus, number> = {
    neu: 0,
    in_bearbeitung: 0,
    angebot_gesendet: 0,
    abgelehnt: 0,
    erledigt: 0,
  };
  
  if (!db) return defaultStats;

  try {
    const allRequests = await db.select().from(requests);
    const stats = { ...defaultStats };
    
    for (const request of allRequests) {
      if (request.status in stats) {
        stats[request.status as RequestStatus]++;
      }
    }
    
    return stats;
  } catch (error) {
    console.error("[Database] Failed to get request stats:", error);
    return defaultStats;
  }
}
