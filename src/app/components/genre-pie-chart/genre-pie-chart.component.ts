// import { CommonModule } from '@angular/common';
// import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
// import { ChartOptions } from 'chart.js';
// import { BaseChartDirective } from 'ng2-charts';

// @Component({
//   selector: 'app-genre-pie-chart',
//   standalone: true,
//   imports: [CommonModule, BaseChartDirective],
//   templateUrl: './genre-pie-chart.component.html',
//   styleUrls: ['./genre-pie-chart.component.scss'],
// })
// export class GenrePieChartComponent implements OnChanges {
//   @Input() genres: string | string[] = [];

//   public chartData: any = {
//     labels: [],
//     datasets: [
//       {
//         data: [],
//         backgroundColor: [],
//       },
//     ],
//   };

//   public chartType = 'pie' as const;

//   public chartOptions: ChartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: 'bottom',
//       },
//     },
//   };

//   ngOnChanges(changes: SimpleChanges): void {
//     if (changes['genres']) {
//       this.prepareChartData();
//     }
//   }

//   prepareChartData() {
//     if (!this.genres) {
//       this.chartData = {
//         labels: [],
//         datasets: [{ data: [], backgroundColor: [] }],
//       };
//       return;
//     }

//     const genreArray = Array.isArray(this.genres)
//       ? this.genres.map((g) => g.trim()).filter((g) => g.length > 0)
//       : this.genres.split(',').map((g) => g.trim()).filter((g) => g.length > 0);

//     if (genreArray.length === 0) {
//       this.chartData = {
//         labels: [],
//         datasets: [{ data: [], backgroundColor: [] }],
//       };
//       return;
//     }

//     const categorizeGenre = (genre: string): string => {
//       const lowerGenre = genre.toLowerCase();

//      if (lowerGenre.includes('rock')) return 'Rock';
//       if (lowerGenre.includes('jazz')) return 'Jazz';
//       if (lowerGenre.includes('folk')) return 'Folk';
//       if (lowerGenre.includes('world')) return 'World';
//       if (lowerGenre.includes('country')) return 'Country';

//       return 'OTHER';
//     };

//     const categorizedGenres = genreArray.map(categorizeGenre);

//     const genreCategories = ['Rock', 'Folk', 'World', 'Country', 'Jazz', 'OTHER'];
//     const colorMap: { [key: string]: string } = {
//       Rock: '#4f21ff',
//       Folk: '#ff3157',
//       World: '#00fff6',
//       Country: '#9eaaff',
//       Jazz: '#f2c2ff',
//       OTHER: '#ebf500',
//     };

//     const data: number[] = genreCategories.map(
//       (category) => categorizedGenres.filter((g) => g === category).length
//     );

//     const filteredLabels: string[] = [];
//     const filteredData: number[] = [];
//     const filteredColors: string[] = [];

//     genreCategories.forEach((category, index) => {
//       if (data[index] > 0) {
//         filteredLabels.push(category);
//         filteredData.push(data[index]);
//         filteredColors.push(colorMap[category]);
//       }
//     });

//     this.chartData = {
//       labels: filteredLabels,
//       datasets: [
//         {
//           data: filteredData,
//           backgroundColor: filteredColors,
//         },
//       ],
//     };
//   }
// }
