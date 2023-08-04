import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';
import * as Chart from 'chart.js';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
})
export class ChartComponent implements OnInit {
  //#region Input, Output

  @ViewChild('myChart') chartHTMLCanvasElement: ElementRef<HTMLCanvasElement>;

  @Input() data: ComponentModel;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    const ctx = this.chartHTMLCanvasElement.nativeElement.getContext('2d');

    if (this.data.style.type === ComponentModelType.LineChart) {
      const chart = new Chart(ctx, {
        // The type of chart we want to create
        type: 'line',

        // The data for our dataset
        data: {
          labels: [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
          ],
          datasets: [
            {
              label: 'My First dataset',
              backgroundColor: 'rgb(255, 99, 132)',
              borderColor: 'rgb(255, 99, 132)',
              data: [0, 10, 5, 2, 20, 30, 45],
            },
          ],
        },

        // Configuration options go here
        options: {},
      });
    }

    if (this.data.style.type === ComponentModelType.BarChart) {
      const myChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ['Red', 'Blue', 'Yellow', 'Green', 'Purple', 'Orange'],
          datasets: [
            {
              label: '# of Votes',
              data: [12, 19, 3, 5, 2, 3],
              backgroundColor: [
                'rgba(255, 99, 132, 0.2)',
                'rgba(54, 162, 235, 0.2)',
                'rgba(255, 206, 86, 0.2)',
                'rgba(75, 192, 192, 0.2)',
                'rgba(153, 102, 255, 0.2)',
                'rgba(255, 159, 64, 0.2)',
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
                'rgba(255, 159, 64, 1)',
              ],
              borderWidth: 1,
            },
          ],
        },
        options: {
          scales: {
            yAxes: [
              {
                ticks: {
                  beginAtZero: true,
                },
              },
            ],
          },
        },
      });
    }

    if (this.data.style.type === ComponentModelType.PieChart) {
      const data = {
        datasets: [
          {
            data: [45, 25, 20, 10],
            backgroundColor: ['#ff6384', '#36a2eb', '#cc65fe', '#ffce56'],
          },
        ],
        labels: ['Red', 'Blue', 'Purple', 'Yellow'],
      };

      // For a pie chart
      const myPieChart = new Chart(ctx, {
        type: 'pie',
        data: data,
      });
    }
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  //#endregion
}
