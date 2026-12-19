import { Bell } from 'lucide-react';
import Dropdown from '../common/Dropdown';
import { NOTIFICATIONS_SUPPORTED } from '../../constants';

// The backend currently exposes no notification endpoints, so this shows an honest
// "not available" state: no fake items and no unread badge. When NOTIFICATIONS_SUPPORTED
// becomes true, fetch from a notificationService here and render the list + unread count.
export default function NotificationMenu() {
  return (
    <Dropdown
      label="Notifications"
      width="w-80"
      trigger={({ props }) => (
        <button type="button" aria-label="Notifications" className="relative rounded-md p-2 text-fg-2 transition-colors hover:bg-white/[0.05] hover:text-fg" {...props}>
          <Bell size={18} />
        </button>
      )}
    >
      {() => (
        <div className="px-5 py-8 text-center">
          <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-line-3 bg-surface-3 text-fg-3">
            <Bell size={16} />
          </span>
          <p className="text-sm font-medium text-fg">{NOTIFICATIONS_SUPPORTED ? 'You’re all caught up' : 'No notifications yet'}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-fg-3">
            {NOTIFICATIONS_SUPPORTED ? 'New activity will appear here.' : 'Notifications aren’t available in this version of the platform. Updates to your applications and interviews live on their own pages.'}
          </p>
        </div>
      )}
    </Dropdown>
  );
}
