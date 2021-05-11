import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsShareComponent } from './tabs-share.component';

describe('TabsShareComponent', () => {
  let component: TabsShareComponent;
  let fixture: ComponentFixture<TabsShareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsShareComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsShareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
