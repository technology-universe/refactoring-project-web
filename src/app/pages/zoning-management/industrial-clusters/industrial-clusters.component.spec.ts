import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialClustersComponent } from './industrial-clusters.component';

describe('IndustrialClustersComponent', () => {
  let component: IndustrialClustersComponent;
  let fixture: ComponentFixture<IndustrialClustersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialClustersComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialClustersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
