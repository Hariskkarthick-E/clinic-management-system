import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export type NotificationType =
  | 'APPOINTMENT_REQUESTED'
  | 'APPOINTMENT_ACCEPTED'
  | 'APPOINTMENT_REJECTED'
  | 'APPOINTMENT_COMPLETED'
  | 'PRESCRIPTION_CREATED'
  | 'ACCESS_REQUEST_CREATED'
  | 'ACCESS_REQUEST_APPROVED'
  | 'ACCESS_REQUEST_REJECTED';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAtIso: string;
  read: boolean;
  meta?: Record<string, unknown>;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = `${environment.apiUrl}/api/notifications`;

  private cached: AppNotification[] = [];

  constructor(private readonly http: HttpClient) {}

  listForUser(userId: string): AppNotification[] {
    this.http.get<AppNotification[]>(this.apiUrl).subscribe({
      next: (list) => { this.cached = list; }
    });
    return this.cached;
  }

  unreadCount(userId: string): number {
    return this.cached.filter((n) => !n.read).length;
  }

  create(input: Omit<AppNotification, 'id' | 'createdAtIso' | 'read'>): AppNotification {
    const placeholder: AppNotification = {
      ...input,
      id: `ntf_pending_${Date.now()}`,
      createdAtIso: new Date().toISOString(),
      read: false
    };

    this.http.post<AppNotification>(this.apiUrl, input).subscribe({
      next: (res) => {
        const idx = this.cached.findIndex((n) => n.id === placeholder.id);
        if (idx >= 0) this.cached[idx] = res;
        else this.cached.unshift(res);
      }
    });

    this.cached.unshift(placeholder);
    return placeholder;
  }

  markAllRead(userId: string): void {
    this.http.put(`${this.apiUrl}/mark-read`, {}).subscribe();

    this.cached = this.cached.map((n) => {
      if (n.userId === userId && !n.read) {
        return { ...n, read: true };
      }
      return n;
    });
  }

  // Async loaders
  async loadForUser(): Promise<AppNotification[]> {
    try {
      this.cached = await firstValueFrom(this.http.get<AppNotification[]>(this.apiUrl));
    } catch { this.cached = []; }
    return this.cached;
  }

  async getUnreadCount(): Promise<number> {
    try {
      const res = await firstValueFrom(this.http.get<{ count: number }>(`${this.apiUrl}/unread-count`));
      return res.count;
    } catch {
      return 0;
    }
  }
}
