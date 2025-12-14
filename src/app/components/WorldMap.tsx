"use client";

import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';

const WorldMap = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [countries, setCountries] = useState<any>(null);

  useEffect(() => {
    d3.json('/countries-50m.json').then((world: any) => {
      setCountries(feature(world, world.objects.countries));
    });
  }, []);

  useEffect(() => {
    if (!countries || !svgRef.current) return;

    const targetCountryIds = ['840', '124', '250', '826', '380', '392', '752']; // USA, CAN, FRA, GBR, ITA, JPN, SWE

    const svg = d3.select(svgRef.current);
    const g = svg.append('g');

    const zoom = d3.zoom()
      .scaleExtent([1, 8])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom as any);

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      svg.attr('width', width).attr('height', height);

      const projection = d3.geoMercator().fitSize([width, height], countries);
      const path = d3.geoPath(projection);

      g.selectAll('path')
        .data(countries.features)
        .join('path')
        .attr('d', path as any)
        .attr('fill', (d: any) => targetCountryIds.includes(d.id) ? '#0097a7' : '#444444')
        .attr('stroke', '#888888')
        .attr('stroke-width', 0.2)
        .style('cursor', (d: any) => targetCountryIds.includes(d.id) ? 'pointer' : 'default');
      
      const bounds: [[number, number], [number, number]] = [[-125, 24], [40, 70]];
      const p1 = projection(bounds[0]);
      const p2 = projection(bounds[1]);

      if (p1 && p2) {
        const scale = 0.9 / Math.max((p2[0] - p1[0]) / width, (p2[1] - p1[1]) / height);
        const midX = (p1[0] + p2[0]) / 2;
        const midY = (p1[1] + p2[1]) / 2;
        const translateX = width / 2 - scale * midX;
        const translateY = height / 2 - scale * midY;

        const initialTransform = d3.zoomIdentity
          .translate(translateX, translateY)
          .scale(scale);
        
        svg.call(zoom.transform as any, initialTransform);
      } else {
        svg.call(zoom.transform as any, d3.zoomIdentity);
      }
    };

    handleResize();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      svg.selectAll('*').remove();
    };
  }, [countries]);

  return <svg ref={svgRef} style={{ backgroundColor: '#121212' }}></svg>;
};

export default WorldMap;
