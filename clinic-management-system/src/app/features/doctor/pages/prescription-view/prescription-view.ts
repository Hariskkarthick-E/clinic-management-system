import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Prescription, PrescriptionService } from '../../../../core/services/prescription.service';

@Component({
  selector: 'app-prescription-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './prescription-view.html',
  styleUrl: './prescription-view.scss'
})
export class PrescriptionView implements OnInit {
  prescription: Prescription | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly rx: PrescriptionService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.prescription = this.rx.getById(id);
  }

  print(): void {
    window.print();
  }
}
