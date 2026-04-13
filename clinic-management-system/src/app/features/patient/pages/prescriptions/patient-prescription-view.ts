import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Prescription, PrescriptionService } from '../../../../core/services/prescription.service';

@Component({
  selector: 'app-patient-prescription-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './patient-prescription-view.html',
  styleUrl: './patient-prescription-view.scss'
})
export class PatientPrescriptionView implements OnInit {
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
