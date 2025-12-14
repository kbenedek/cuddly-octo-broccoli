"use client";

import React, { useRef, useEffect, useMemo } from 'react';
import * as d3 from 'd3';

const PieChart = ({ data }: { data: { label: string, value: number }[] }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 220; // Adjusted size
    const height = 220; // Adjusted size
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);
    
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const color = d3.scaleOrdinal()
      .domain(data.map(d => d.label))
      .range(['#0097a7', '#444444']);

    const pie = d3.pie<{ label: string, value: number }>().value(d => d.value).sort(null);
    const data_ready = pie(data);

    const arcGenerator = d3.arc().innerRadius(0).outerRadius(radius);

    g.selectAll('path')
      .data(data_ready)
      .join('path')
      .attr('d', arcGenerator as any)
      .attr('fill', (d) => color(d.data.label) as string)
      .attr('stroke', '#121212')
      .style('stroke-width', '2px');

    // Elegant labels
    g.selectAll('text')
      .data(data_ready)
      .join('text')
      .text(d => `${d.data.value.toFixed(1)}%`) // Use toFixed(1) for more precision
      .attr('transform', d => `translate(${arcGenerator.centroid(d as any)})`)
      .style('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('font-weight', 'bold')
      .style('fill', '#ffffff');

  }, [data]);

  return <svg ref={svgRef}></svg>;
};

const PieCharts = ({ currentYear }: { currentYear: number }) => {
  const wealthShareData = useMemo(() => {
    const baseShare = 50;
    const increase = (currentYear - 1850) * 0.15;
    const share = Math.min(baseShare + increase, 90);
    return [
      { label: 'Richest 10%', value: share },
      { label: 'Rest', value: 100 - share }
    ];
  }, [currentYear]);

  const highWealthData = useMemo(() => {
    const baseAmount = 1; // Start at 1%
    const increase = (currentYear - 1850) * (4 / 170); // Range of 4 (5-1) over 170 years
    const amount = Math.min(baseAmount + increase, 5);
    return [
      { label: '>10x Median', value: amount },
      { label: 'Rest', value: 100 - amount }
    ];
  }, [currentYear]);

  const chartContainerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px'
  };

  const titleStyle: React.CSSProperties = {
    color: '#cccccc',
    fontSize: '16px',
    fontWeight: 'bold',
    textAlign: 'center'
  };

  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      left: '20px', 
      height: 'calc(100vh - 150px)',
      zIndex: 10, 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'space-around',
      padding: '20px 0'
    }}>
      <div style={chartContainerStyle}>
        <h3 style={titleStyle}>Wealth Share of Richest 10%</h3>
        <PieChart data={wealthShareData} />
      </div>
      <div style={chartContainerStyle}>
        <h3 style={titleStyle}>Population with &gt;10x Median Wealth</h3>
        <PieChart data={highWealthData} />
      </div>
    </div>
  );
};

export default PieCharts;
