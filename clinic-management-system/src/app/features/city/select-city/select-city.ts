import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { City, CityService } from '../../../core/services/city.service';

@Component({
  selector: 'app-select-city',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './select-city.html',
  styleUrl: './select-city.scss'
})
export class SelectCity {
  readonly cities: City[] = ['Chennai', 'Madurai'];

  constructor(
    private readonly cityService: CityService,
    private readonly router: Router
  ) {}

  selectCity(city: City): void {
    this.cityService.setSelectedCity(city);
    void this.router.navigateByUrl('/');
  }
}
