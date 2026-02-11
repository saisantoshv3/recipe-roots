
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { OriginPoint } from '../types';

interface WorldMapProps {
  points: OriginPoint[];
  activeWord?: string;
}

const WorldMap: React.FC<WorldMapProps> = ({ points, activeWord }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const svg = d3.select(svgRef.current);
    
    // Clear previous elements if points change significantly
    svg.selectAll("*").remove();

    const g = svg.append("g").attr("class", "map-root");

    const projection = d3.geoMercator()
      .scale(width / 5.5)
      .translate([width / 2.3, height / 1.6]);

    const path = d3.geoPath().projection(projection);

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 12])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then((data: any) => {
      // Graticule
      const graticule = d3.geoGraticule();
      g.append("path")
        .datum(graticule)
        .attr("d", path)
        .attr("fill", "none")
        .attr("stroke", "rgba(0,0,0,0.1)")
        .attr("stroke-width", 0.5);

      // Map Paths
      g.selectAll(".country")
        .data(data.features)
        .enter()
        .append("path")
        .attr("class", "country")
        .attr("d", path)
        .attr("fill", "#94bcb0")
        .attr("stroke", "rgba(0,0,0,0.3)")
        .attr("stroke-width", 0.8);

      if (points.length > 0) {
        const coords: [number, number][] = points.map(p => [p.lng, p.lat]);
        
        // Migration Path
        const lineGenerator = d3.line()
          .x(d => projection(d as [number, number])![0])
          .y(d => projection(d as [number, number])![1])
          .curve(d3.curveCatmullRom.alpha(0.5));

        const migrationPath = g.append("path")
          .datum(coords)
          .attr("fill", "none")
          .attr("stroke", "#000")
          .attr("stroke-width", 2)
          .attr("stroke-dasharray", "6,3")
          .attr("d", lineGenerator)
          .attr("opacity", 0);

        migrationPath.transition()
          .duration(1000)
          .attr("opacity", 1);

        // Nodes
        points.forEach((p, i) => {
          const [x, y] = projection([p.lng, p.lat])!;
          const node = g.append("g")
            .attr("transform", `translate(${x}, ${y})`)
            .attr("opacity", 0);

          node.append("circle")
            .attr("r", i === 0 ? 12 : 8)
            .attr("fill", "#000")
            .attr("stroke", "#fff")
            .attr("stroke-width", 2);

          node.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", "0.35em")
            .attr("fill", "#fff")
            .attr("font-size", i === 0 ? "12px" : "8px")
            .attr("font-weight", "bold")
            .text(i === 0 ? "X" : i + 1);

          node.transition()
            .delay(500 + i * 200)
            .duration(800)
            .attr("opacity", 1);

          if (i === 0 && activeWord) {
             const label = g.append("g")
              .attr("transform", `translate(${x - 70}, ${y - 45})`)
              .attr("opacity", 0);
            
            label.append("rect")
              .attr("width", 140)
              .attr("height", 32)
              .attr("fill", "#000");
              
            label.append("text")
              .attr("x", 70)
              .attr("y", 20)
              .attr("text-anchor", "middle")
              .attr("fill", "#fff")
              .attr("font-size", "14px")
              .attr("font-weight", "bold")
              .attr("class", "uppercase tracking-widest")
              .text(activeWord);

            label.transition()
              .delay(1200)
              .duration(500)
              .attr("opacity", 1);
          }
        });

        // Smart Zoom with Padding
        const bounds = d3.geoBounds({ type: "MultiPoint", coordinates: coords });
        const [bottomLeft, topRight] = [projection(bounds[0])!, projection(bounds[1])!];
        const dx = topRight[0] - bottomLeft[0];
        const dy = bottomLeft[1] - topRight[1];
        const cx = (bottomLeft[0] + topRight[0]) / 2;
        const cy = (bottomLeft[1] + topRight[1]) / 2;
        
        // Ensure sidebar doesn't overlap centered content by offsetting cx
        const centerOffset = width > 1024 ? width * 0.1 : 0;
        const scale = Math.min(6, 0.6 / Math.max(dx / width, dy / height));
        
        svg.transition()
          .duration(2000)
          .ease(d3.easeCubicInOut)
          .call(
            zoom.transform,
            d3.zoomIdentity
              .translate(width / 2 - centerOffset, height / 2)
              .scale(scale)
              .translate(-cx, -cy)
          );
      }
    });

  }, [points, activeWord]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden">
      <svg ref={svgRef} className="w-full h-full" />
      <div className="absolute left-6 bottom-32 flex flex-col gap-10 text-[9px] font-bold opacity-20 uppercase pointer-events-none">
        <div>LAT_45N</div>
        <div>LAT_30N</div>
        <div>LAT_15N</div>
      </div>
    </div>
  );
};

export default WorldMap;
