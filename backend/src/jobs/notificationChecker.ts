import { Tenant } from '../models/Tenant';
import { checkUpcomingMaintenance, checkExpiringInsurance, checkEndingReservations } from '../services/notificationsService';

export async function checkAllNotifications(): Promise<void> {
  try {
    const tenants = await Tenant.find({}).lean();
    
    console.log(`[NotificationChecker] Checking notifications for ${tenants.length} tenants...`);

    for (const tenant of tenants) {
      const tenantId = tenant._id.toString();
      
      try {
        await checkUpcomingMaintenance(tenantId);
        await checkExpiringInsurance(tenantId);
        await checkEndingReservations(tenantId);
      } catch (error) {
        console.error(`[NotificationChecker] Error checking notifications for tenant ${tenantId}:`, error);
      }
    }

    console.log('[NotificationChecker] Notification check completed');
  } catch (error) {
    console.error('[NotificationChecker] Error in notification checker:', error);
  }
}

