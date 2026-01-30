import { processFollowUps } from "./emailService";

/**
 * Follow-up Cron Handler
 * 
 * Dieser Handler prüft alle Anfragen mit Status "angebot_gesendet"
 * die seit mehr als 48 Stunden ohne Statusänderung sind und
 * sendet automatische Follow-up Erinnerungen.
 * 
 * Kann über einen externen Cron-Service aufgerufen werden:
 * - Empfohlenes Intervall: alle 6 Stunden
 * - Endpoint: POST /api/cron/follow-up
 * - Header: Authorization: Bearer <CRON_SECRET>
 */

export async function handleFollowUpCron(): Promise<{
  success: boolean;
  processed: number;
  message: string;
}> {
  console.log("[FollowUpCron] Starting follow-up processing...");
  
  try {
    const processedCount = await processFollowUps();
    
    console.log(`[FollowUpCron] Completed. Processed ${processedCount} follow-ups.`);
    
    return {
      success: true,
      processed: processedCount,
      message: `${processedCount} Follow-up(s) verarbeitet.`,
    };
  } catch (error) {
    console.error("[FollowUpCron] Error:", error);
    
    return {
      success: false,
      processed: 0,
      message: "Fehler bei der Follow-up Verarbeitung.",
    };
  }
}
