import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialClusterDetailCreateComponent } from './industrial-cluster-detail-create.component';

describe('IndustrialClusterDetailCreateComponent', () => {
  let component: IndustrialClusterDetailCreateComponent;
  let fixture: ComponentFixture<IndustrialClusterDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialClusterDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialClusterDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
