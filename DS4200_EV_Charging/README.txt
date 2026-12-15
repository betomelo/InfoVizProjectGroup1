DS4200 EV Charging Visualizations 3 and 4

FASTEST: Open visualization3.html and visualization4.html in a web browser. They are interactive and do not need Python. Internet access is needed for Vega JavaScript libraries.

TO RE-RUN: Open Visualization3and4.ipynb in JupyterLab. Keep all included CSV and shapefile components in the same folder. Run cells from top to bottom. Install Python packages if needed: pandas numpy altair geopandas pyogrio shapely.

The original nationwide Census shapefile was reduced to the ZIP areas in the supplied income Census file to make sharing easier; its original base filename is preserved so notebook paths still work.

WEBSITE: website/index.html embeds visualization1.html to visualization5.html directly from this folder (no copies). To update a chart on the website, re-run its notebook (Viz1_and_Viz2.ipynb, Visualization3and4.ipynb or Visualization_5.ipynb) so it overwrites the HTML file here, then commit and push. To preview locally, run "python3 -m http.server" from the repository root and open http://localhost:8000/DS4200_EV_Charging/website/index.html.
