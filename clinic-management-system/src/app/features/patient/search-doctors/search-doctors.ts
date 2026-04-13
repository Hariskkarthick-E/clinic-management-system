import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CityService } from '../../../core/services/city.service';
import { MockDataService, DoctorDirectoryItem } from '../../../core/services/mock-data.service';

type SortBy = 'price_low' | 'price_high' | 'rating_high';

@Component({
  selector: 'app-search-doctors',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './search-doctors.html',
  styleUrl: './search-doctors.scss'
})
export class SearchDoctors implements OnInit {
  doctors: DoctorDirectoryItem[] = [];
  filtered: DoctorDirectoryItem[] = [];
  specializations: string[] = [];

  query = '';
  specialization = '';
  maxFee: number | null = null;
  sortBy: SortBy = 'rating_high';

  constructor(
    private readonly cityService: CityService,
    private readonly mock: MockDataService
  ) {}

  ngOnInit(): void {
    const city = this.cityService.getSelectedCity();
    if (!city) return;

    this.doctors = this.mock.getDoctors(city);
    this.specializations = this.mock.getAllSpecializations(city);
    this.apply();
  }

  apply(): void {
    const q = this.query.trim().toLowerCase();

    let list = this.doctors.filter((d) => {
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.clinicAddress.toLowerCase().includes(q);

      const matchesSpec = !this.specialization || d.specialization === this.specialization;

      const matchesFee = this.maxFee == null || d.fee <= this.maxFee;

      return matchesQuery && matchesSpec && matchesFee;
    });

    list = this.sort(list);
    this.filtered = list;
  }

  private sort(list: DoctorDirectoryItem[]): DoctorDirectoryItem[] {
    const copy = [...list];
    switch (this.sortBy) {
      case 'price_low':
        return copy.sort((a, b) => a.fee - b.fee);
      case 'price_high':
        return copy.sort((a, b) => b.fee - a.fee);
      case 'rating_high':
      default:
        return copy.sort((a, b) => b.rating - a.rating);
    }
  }

  getMapsUrl(d: DoctorDirectoryItem): string {
    return `https://www.google.com/maps?q=${encodeURIComponent(`${d.lat},${d.lng}`)}`;
  }
}
