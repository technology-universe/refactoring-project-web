import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialClusterDetailComponent } from './industrial-cluster-detail.component';

describe('IndustrialClusterDetailComponent', () => {
  let component: IndustrialClusterDetailComponent;
  let fixture: ComponentFixture<IndustrialClusterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialClusterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialClusterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
