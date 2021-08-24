import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndustrialClustersCreateComponent } from './industrial-clusters-create.component';

describe('IndustrialClustersCreateComponent', () => {
  let component: IndustrialClustersCreateComponent;
  let fixture: ComponentFixture<IndustrialClustersCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndustrialClustersCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndustrialClustersCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
