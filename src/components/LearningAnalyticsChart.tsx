import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { 
  TrendingUp, 
  Calendar, 
  Clock, 
  Flame, 
  Target, 
  Sparkles, 
  Award, 
  BookOpen, 
  BarChart2, 
  CheckCircle2, 
  HelpCircle,
  Filter
} from 'lucide-react';

export interface DailyStudyLog {
  date: Date;
  dateStr: string; // e.g. "Jul 12"
  hours: number; // e.g. 3.5
  targetHours: number; // e.g. 4.0
  videosWatched: number;
  testsSolved: number;
  pdfPagesRead: number;
  primarySubject: string;
}

export const LearningAnalyticsChart: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [timeRange, setTimeRange] = useState<'30' | '14' | '7'>('30');
  const [chartType, setChartType] = useState<'combined' | 'bar' | 'line'>('combined');
  const [hoveredData, setHoveredData] = useState<DailyStudyLog | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(800);

  // Generate deterministic past 30 days mock learning analytics data
  const generateData = (): DailyStudyLog[] => {
    const data: DailyStudyLog[] = [];
    const now = new Date();
    const totalDays = 30;

    const subjects = [
      'Indian Polity', 
      'Quantitative Aptitude', 
      'Reasoning & Intelligence', 
      'General Science (NCERT)', 
      'English Comprehension',
      'Modern History'
    ];

    // Seeded pseudo-random hours curve for realistic consistency
    const hourPattern = [
      2.5, 3.8, 4.2, 5.0, 3.0, 6.2, 1.8, 
      4.0, 4.5, 5.5, 3.2, 2.0, 6.0, 4.8, 
      3.5, 5.0, 4.2, 6.5, 2.8, 4.0, 5.2, 
      3.8, 4.5, 6.0, 5.0, 2.2, 4.8, 5.8, 3.0, 4.5
    ];

    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      
      const patternIdx = (totalDays - 1 - i) % hourPattern.length;
      const hours = hourPattern[patternIdx];
      const primarySubject = subjects[patternIdx % subjects.length];

      data.push({
        date: d,
        dateStr: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        hours: hours,
        targetHours: 4.0,
        videosWatched: Math.round(hours * 1.8),
        testsSolved: hours > 4 ? 2 : (hours > 2 ? 1 : 0),
        pdfPagesRead: Math.round(hours * 12),
        primarySubject: primarySubject
      });
    }
    return data;
  };

  const [fullData] = useState<DailyStudyLog[]>(generateData());

  // Handle ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const width = entries[0].contentRect.width;
      if (width > 0) setContainerWidth(width);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Filter dataset by range
  const daysCount = parseInt(timeRange, 10);
  const activeData = fullData.slice(fullData.length - daysCount);

  // Computed Summary Stats
  const totalHours = activeData.reduce((acc, curr) => acc + curr.hours, 0);
  const avgHours = (totalHours / activeData.length).toFixed(1);
  const peakDay = [...activeData].sort((a, b) => b.hours - a.hours)[0];
  const totalVideos = activeData.reduce((acc, curr) => acc + curr.videosWatched, 0);
  const totalTests = activeData.reduce((acc, curr) => acc + curr.testsSolved, 0);
  const streakCount = 18; // 18-day active streak

  // Render D3 Chart
  useEffect(() => {
    if (!svgRef.current || containerWidth <= 0 || activeData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear canvas

    const margin = { top: 25, right: 30, bottom: 45, left: 45 };
    const width = Math.max(300, containerWidth - margin.left - margin.right);
    const height = 320 - margin.top - margin.bottom;

    const g = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Gradient definition for SVG background area
    const defs = svg.append('defs');

    const areaGradient = defs.append('linearGradient')
      .attr('id', 'study-area-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    areaGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#4f46e5')
      .attr('stop-opacity', 0.4);

    areaGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#4f46e5')
      .attr('stop-opacity', 0.0);

    const barGradient = defs.append('linearGradient')
      .attr('id', 'study-bar-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    barGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#3b82f6');

    barGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#1d4ed8');

    // X and Y Scales
    const xScale = d3.scaleBand<string>()
      .domain(activeData.map(d => d.dateStr))
      .range([0, width])
      .padding(0.3);

    const maxVal = d3.max(activeData, (d: DailyStudyLog) => d.hours) || 8;
    const maxHours = Math.max(8, maxVal);
    const yScale = d3.scaleLinear()
      .domain([0, maxHours])
      .range([height, 0])
      .nice();

    // Gridlines
    const yAxisGrid = d3.axisLeft(yScale)
      .tickSize(-width)
      .tickFormat(() => '')
      .ticks(5);

    g.append('g')
      .attr('class', 'grid-lines')
      .call(yAxisGrid)
      .selectAll('line')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-dasharray', '3,3');

    g.selectAll('.grid-lines .domain').remove();

    // Target Goal Line (e.g. 4.0 Hours Benchmark)
    const targetY = yScale(4.0);
    g.append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', targetY)
      .attr('y2', targetY)
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5,5');

    g.append('text')
      .attr('x', width - 8)
      .attr('y', targetY - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#d97706')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text('Daily Goal: 4.0 hrs');

    // Draw Bar Chart (if combined or bar)
    if (chartType === 'combined' || chartType === 'bar') {
      g.selectAll('.bar')
        .data(activeData)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', (d: DailyStudyLog) => xScale(d.dateStr) || 0)
        .attr('width', xScale.bandwidth())
        .attr('y', (d: DailyStudyLog) => yScale(d.hours))
        .attr('height', (d: DailyStudyLog) => height - yScale(d.hours))
        .attr('rx', 4)
        .attr('fill', (d: DailyStudyLog) => d.hours >= 4.0 ? 'url(#study-bar-gradient)' : '#93c5fd')
        .attr('opacity', chartType === 'combined' ? 0.65 : 0.9)
        .style('transition', 'all 0.2s ease');
    }

    // Draw Trend Line & Gradient Area (if combined or line)
    if (chartType === 'combined' || chartType === 'line') {
      const lineGenerator = d3.line<DailyStudyLog>()
        .x((d: DailyStudyLog) => (xScale(d.dateStr) || 0) + xScale.bandwidth() / 2)
        .y((d: DailyStudyLog) => yScale(d.hours))
        .curve(d3.curveMonotoneX);

      const areaGenerator = d3.area<DailyStudyLog>()
        .x((d: DailyStudyLog) => (xScale(d.dateStr) || 0) + xScale.bandwidth() / 2)
        .y0(height)
        .y1((d: DailyStudyLog) => yScale(d.hours))
        .curve(d3.curveMonotoneX);

      // Gradient Area
      g.append('path')
        .datum(activeData)
        .attr('fill', 'url(#study-area-gradient)')
        .attr('d', areaGenerator);

      // Line Path
      g.append('path')
        .datum(activeData)
        .attr('fill', 'none')
        .attr('stroke', '#4f46e5')
        .attr('stroke-width', 3)
        .attr('d', lineGenerator);

      // Data Circles
      g.selectAll('.dot')
        .data(activeData)
        .enter()
        .append('circle')
        .attr('class', 'dot')
        .attr('cx', (d: DailyStudyLog) => (xScale(d.dateStr) || 0) + xScale.bandwidth() / 2)
        .attr('cy', (d: DailyStudyLog) => yScale(d.hours))
        .attr('r', 4)
        .attr('fill', '#ffffff')
        .attr('stroke', '#4f46e5')
        .attr('stroke-width', 2.5);
    }

    // X Axis
    const xAxis = d3.axisBottom(xScale);
    const xAxisG = g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis);

    xAxisG.selectAll('text')
      .attr('fill', '#64748b')
      .attr('font-size', timeRange === '30' ? '9px' : '11px')
      .attr('font-weight', '600')
      .attr('transform', timeRange === '30' ? 'rotate(-25)' : 'rotate(0)')
      .style('text-anchor', timeRange === '30' ? 'end' : 'middle');

    xAxisG.selectAll('line').attr('stroke', '#cbd5e1');
    xAxisG.select('.domain').attr('stroke', '#cbd5e1');

    // Y Axis
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat((d) => `${d}h`);
    const yAxisG = g.append('g').call(yAxis);

    yAxisG.selectAll('text')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-weight', '600');

    yAxisG.selectAll('line').remove();
    yAxisG.select('.domain').remove();

    // Hover Tooltip Overlay rects
    g.selectAll('.overlay-rect')
      .data(activeData)
      .enter()
      .append('rect')
      .attr('class', 'overlay-rect')
      .attr('x', (d: DailyStudyLog) => xScale(d.dateStr) || 0)
      .attr('width', xScale.bandwidth())
      .attr('y', 0)
      .attr('height', height)
      .attr('fill', 'transparent')
      .attr('cursor', 'pointer')
      .on('mouseenter', (_, d: DailyStudyLog) => setHoveredData(d))
      .on('mouseleave', () => setHoveredData(null));

  }, [activeData, containerWidth, chartType, timeRange]);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
              <span>D3 Interactive Analytics • Past Month</span>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Learning Analytics & Daily Study Hours</span>
          </h2>
          <p className="text-xs text-slate-500 font-normal mt-0.5">
            Visualize your daily study duration, subject distribution, and prep consistency over time.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Range Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setTimeRange('7')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                timeRange === '7' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setTimeRange('14')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                timeRange === '14' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              14 Days
            </button>
            <button
              onClick={() => setTimeRange('30')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                timeRange === '30' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 Days
            </button>
          </div>

          {/* Chart Type Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setChartType('combined')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartType === 'combined' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
              title="Combined Bar + Line"
            >
              Combined
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartType === 'bar' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
              title="Bar Chart View"
            >
              Bars
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                chartType === 'line' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
              title="Trend Line View"
            >
              Trend
            </button>
          </div>
        </div>
      </div>

      {/* 4 Essential Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Hours */}
        <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100/90 space-y-1">
          <div className="flex items-center justify-between text-indigo-700 text-xs font-bold">
            <span>Total Study Hours</span>
            <Clock className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalHours.toFixed(1)} <span className="text-xs font-normal text-slate-500">hrs</span>
          </div>
          <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
            <span>↑ 14% vs last period</span>
          </div>
        </div>

        {/* Daily Average */}
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100/90 space-y-1">
          <div className="flex items-center justify-between text-amber-800 text-xs font-bold">
            <span>Daily Average</span>
            <Target className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {avgHours} <span className="text-xs font-normal text-slate-500">hrs / day</span>
          </div>
          <div className="text-[10px] text-amber-800 font-bold">
            Goal: 4.0 hrs/day
          </div>
        </div>

        {/* Study Streak */}
        <div className="p-4 rounded-2xl bg-orange-50/80 border border-orange-100/90 space-y-1">
          <div className="flex items-center justify-between text-orange-800 text-xs font-bold">
            <span>Study Streak</span>
            <Flame className="w-4 h-4 text-orange-600 fill-orange-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {streakCount} <span className="text-xs font-normal text-slate-500">Days</span>
          </div>
          <div className="text-[10px] text-orange-700 font-bold">
            🔥 Keep it up!
          </div>
        </div>

        {/* Peak Session */}
        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100/90 space-y-1">
          <div className="flex items-center justify-between text-emerald-800 text-xs font-bold">
            <span>Peak Study Session</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {peakDay ? peakDay.hours : 0} <span className="text-xs font-normal text-slate-500">hrs</span>
          </div>
          <div className="text-[10px] text-emerald-800 font-bold truncate">
            {peakDay ? peakDay.dateStr : '-'} ({peakDay?.primarySubject})
          </div>
        </div>
      </div>

      {/* Main D3 Chart Canvas Container */}
      <div className="relative space-y-2">
        {/* Hover Banner Detail */}
        <div className="h-10 flex items-center justify-between px-4 py-2 bg-slate-900 text-white rounded-2xl text-xs font-bold transition-all shadow-xs">
          {hoveredData ? (
            <div className="flex items-center justify-between w-full">
              <span className="text-amber-300 font-black">{hoveredData.dateStr}: {hoveredData.hours} Hours Studied</span>
              <div className="hidden sm:flex items-center gap-4 text-[11px] text-slate-300">
                <span>📹 {hoveredData.videosWatched} Videos</span>
                <span>📝 {hoveredData.pdfPagesRead} PDF Pages</span>
                <span>🏆 {hoveredData.testsSolved} Mock Tests</span>
                <span className="text-emerald-400">Subject: {hoveredData.primarySubject}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-400 text-xs font-normal">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Hover over any chart bar or trend node to view detailed subject logs and metrics.</span>
            </div>
          )}
        </div>

        {/* SVG Container */}
        <div ref={containerRef} className="w-full bg-slate-50/70 border border-slate-200/80 rounded-2xl p-2 overflow-x-auto">
          <svg ref={svgRef} className="w-full block" />
        </div>
      </div>

      {/* Subject Breakdown & Practice Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Subject Time Allocation */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Subject-wise Time Allocation</span>
          </h3>
          
          <div className="space-y-2.5 text-xs font-bold text-slate-700">
            <div>
              <div className="flex justify-between mb-1">
                <span>Indian Polity & Constitution</span>
                <span className="text-indigo-600">32% (36 hrs)</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: '32%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Quantitative Aptitude</span>
                <span className="text-blue-600">28% (31.5 hrs)</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: '28%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Reasoning & Intelligence</span>
                <span className="text-emerald-600">22% (24.7 hrs)</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: '22%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>General Science & English</span>
                <span className="text-amber-600">18% (20.3 hrs)</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '18%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Accomplishments */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
          <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Past Month Milestone Achievements</span>
          </h3>

          <div className="space-y-2.5">
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                {totalVideos}
              </div>
              <div>
                <div className="font-extrabold text-slate-900">Video Lectures Completed</div>
                <div className="text-[11px] text-slate-500">Streamed with TSS watermark overlay</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-black">
                {totalTests}
              </div>
              <div>
                <div className="font-extrabold text-slate-900">Full Mock Tests Submitted</div>
                <div className="text-[11px] text-slate-500">Real TCS exam interface with AIR scorecards</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                100%
              </div>
              <div>
                <div className="font-extrabold text-slate-900">Consistent Daily Goal Tracker</div>
                <div className="text-[11px] text-slate-500">Averaging {avgHours} hours study time per day</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
