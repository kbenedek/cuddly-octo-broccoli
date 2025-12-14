"use client";

import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';

const Timeline = ({ currentYear, setCurrentYear }: { currentYear: number, setCurrentYear: (year: number) => void }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const negativeEvents = [
    { year: 1837, name: 'Panic of 1837', level: 1 },
    { year: 1845, name: 'Great Famine (Ireland)', level: 2 },
    { year: 1848, name: 'Revolutions of 1848', level: 3 },
    { year: 1914, name: 'WW1 Begins', level: 1 },
    { year: 1929, name: 'Great Depression', level: 1 },
    { year: 1939, name: 'WW2 Begins', level: 1 },
    { year: 1950, name: 'Korean War', level: 2},
    { year: 1955, name: 'Vietnam War', level: 3},
    { year: 1973, name: 'Oil Crisis', level: 2},
    { year: 2000, name: 'Dot-com Bubble', level: 3},
    { year: 2001, name: '9/11', level: 1 },
    { year: 2008, name: 'Financial Crisis', level: 2 },
  ];

  const negativeEventYears = new Set(negativeEvents.map(e => e.year));

  // Effect for drawing the chart and setting initial position
  useEffect(() => {
    if (!svgRef.current || !scrollRef.current) return;

    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 60, right: 30, bottom: 30, left: 40 };
    const height = 150 - margin.top - margin.bottom;
    const width = 6000 - margin.left - margin.right;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const data = d3.range(1830, 2021).map(year => {
      let value = (year - 1830) * 0.1 + Math.random() * 5;
      if (negativeEventYears.has(year)) {
        value *= 0.5;
      }
      return { year: new Date(year, 0, 1), value };
    });

    const x = d3.scaleTime()
      .domain([new Date(1830, 0, 1), new Date(2020, 0, 1)])
      .range([0, width]);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) as number])
      .range([height, 0]);

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(d3.timeYear.every(10)))
      .selectAll('text')
      .style('fill', '#cccccc');
    
    svg.selectAll('.domain, .tick line').style('stroke', '#cccccc');

    const line = d3.line<{ year: Date, value: number }>()
      .x(d => x(d.year))
      .y(d => y(d.value));

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#0097a7')
      .attr('stroke-width', 1.5)
      .attr('d', line);

    const eventGroup = svg.append('g');

    const eventLabelY = (level: number) => -8 - ((level - 1) * 14);

    eventGroup.selectAll('line')
      .data(negativeEvents)
      .enter()
      .append('line')
      .attr('x1', d => x(new Date(d.year, 0, 1)))
      .attr('x2', d => x(new Date(d.year, 0, 1)))
      .attr('y1', d => eventLabelY(d.level) + 4)
      .attr('y2', height)
      .attr('stroke', '#ff4081')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4');

    eventGroup.selectAll('text')
      .data(negativeEvents)
      .enter()
      .append('text')
      .attr('x', d => x(new Date(d.year, 0, 1)))
      .attr('y', d => eventLabelY(d.level))
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .style('fill', '#ff4081')
      .style('font-size', '12px');

    const handleScroll = () => {
      if (!scrollRef.current) return;
      const { scrollLeft, clientWidth } = scrollRef.current;
      const dateAtCenter = x.invert(scrollLeft + clientWidth / 2 - margin.left);
      setCurrentYear(dateAtCenter.getFullYear());
    };

    const scrollElement = scrollRef.current;
    scrollElement.addEventListener('scroll', handleScroll);

    const initialYearPosition = x(new Date(currentYear, 0, 1));
    scrollElement.scrollLeft = initialYearPosition - (scrollElement.clientWidth / 2) + margin.left;

    return () => {
      scrollElement?.removeEventListener('scroll', handleScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Effect for handling the animation
  useEffect(() => {
    const animateScroll = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft += 1;
        animationFrameId.current = requestAnimationFrame(animateScroll);
      }
    };

    if (isPlaying) {
      animationFrameId.current = requestAnimationFrame(animateScroll);
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying]);

  return (
    <div style={{ position: 'fixed', bottom: 0, width: '100%', backgroundColor: 'rgba(40, 40, 40, 0.8)' }}>
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '10px',
        transform: 'translateX(-50%)',
        zIndex: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '5px',
        backgroundColor: 'rgba(40, 40, 40, 1)',
        padding: '5px 10px',
        borderRadius: '5px'
      }}>
        <div style={{ color: '#ff4081', fontSize: '1.2rem', fontWeight: 'bold' }}>
          {currentYear}
        </div>
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          style={{ cursor: 'pointer' }}
        >
          {isPlaying ? 'Pause' : 'Start'}
        </button>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '2px', backgroundColor: '#ff4081', transform: 'translateX(-50%)', zIndex: 1 }}></div>
      <div ref={scrollRef} style={{ overflowX: 'scroll' }}>
        <svg ref={svgRef}></svg>
      </div>
    </div>
  );
};

export default Timeline;
