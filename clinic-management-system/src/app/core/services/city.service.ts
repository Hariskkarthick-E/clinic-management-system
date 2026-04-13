import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

export type City = 'Chennai' | 'Madurai';

@Injectable({
  providedIn: 'root'
})
export class CityService {
  private static readonly CITY_KEY = 'selected_city';

  constructor(private readonly storage: StorageService) {}

  getSelectedCity(): City | null {
    const raw = this.storage.getItem(CityService.CITY_KEY);
    if (raw === 'Chennai' || raw === 'Madurai') return raw;
    return null;
  }

  setSelectedCity(city: City): void {
    this.storage.setItem(CityService.CITY_KEY, city);
  }

  clearSelectedCity(): void {
    this.storage.removeItem(CityService.CITY_KEY);
  }
}
