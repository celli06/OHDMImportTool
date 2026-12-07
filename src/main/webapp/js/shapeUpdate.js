let baseUrl = "http://localhost:8080/"
let classificationDropDown;
let importedShapes;
let tableKey;
let OHDMClasses;

$(document).ready(function () {
    getOHDMInformation();
});


function getOHDMInformation() {
    let xhr = new XMLHttpRequest();
    let url = baseUrl + "OHDMInformation";
    xhr.open("GET", url, true);
    tableKey = getUrlVars()["tableKey"];

    console.log(getUrlVars())

    if (tableKey) {
        sendDataWithKey(tableKey);
    } else {
        sendDataWithoutKey();
    }

    xhr.onload = function (e) {
        if (this.status === 200) {
            let data = this.response;
            let dataObj = JSON.parse(data);

            console.log(dataObj);
            OHDMClasses = dataObj;

            classificationDropDown = document.createElement("select");

            // for (let i = 0; i < dataObj.length; i++) {
            //     let currentData = dataObj[i];
            //     let currentOption = document.createElement("option");
            //
            //     currentOption.value = currentData.id;
            //     currentOption.text = currentData.subclassName;
            //     classificationDropDown.append(currentOption);
            // }
        }
    };
    xhr.send();

}

function sendData() {
    let key = $("#key").val();
    let xhr = new XMLHttpRequest();
    let url = baseUrl + "ShapeUpdate.html?tableKey=" + key;

    xhr.open("GET", url, true);

    xhr.onload = function (e) {
        if (this.status === 200) {
            let data = this.response;
            let dataObj = JSON.parse(data);

            console.log(dataObj);
            $("#importedShapes").empty();
            $("#importTables").empty();
            displayImportedShapes(dataObj.importedShapes);
            importedShapes = dataObj.importedShapes;
        }
    };
    xhr.send();
}

function sendDataWithKey(tableKey) {

    let xhr = new XMLHttpRequest();
    let url = baseUrl + "ShapeUpdate?tableKey=" + tableKey;
    tableKey = "";

    xhr.open("GET", url, true);

    xhr.onload = function (e) {
        if (this.status === 200) {
            let data = this.response;
            let dataObj = JSON.parse(data);

            console.log(dataObj);
            $("#importedShapes").empty();
            $("#importTables").empty();
            displayImportedShapes(dataObj.importedShapes);
            importedShapes = dataObj.importedShapes;
        }
    };
    xhr.send();
}

function displayImportedShapes(importedShapes) {
    for (let i = 0; i < importedShapes.length; i++) {
        let id = importedShapes[i].id;
        let name = importedShapes[i].name;
        let validSince = "";
        let validUntil = "";
        if (importedShapes[i].validSince) {
            validSince = getDate(importedShapes[i].validSince);
        }

        if (importedShapes[i].validUntil) {
            validUntil = getDate(importedShapes[i].validUntil);
        }

        let classificationId = importedShapes[i].classificationId;
        let geoJsonObj = JSON.parse(importedShapes[i].geoJson);

        let shapeId = "Shape-" + id;
        let mapId = "map-" + shapeId;
        classificationDropDown.setAttribute("id", "class" + i);
        let importedShapeForm =
            $("<form id='" + i + "'>" +
                "<div class='form-group row'>" +
                "<label class='col-3'>ID</label>" +
                "<input type='text' readonly value='" + id + "'/>" +
                "<div class='info'><i class='icon-info-sign'></i><span class='extra-info'>Hier handelt es sich um das ID der Shapefile </span></div>" +
                "</div>" +
                "<div class='form-group row'>" +
                "<label class='col-3'>Name</label>" +
                "<input type='text' value='" + name + "' id='name" + i + "'/>" +
                "<div class='info'><i class='icon-info-sign'></i><span class='extra-info'>Hier handelt es sich um der Name der Shapefile </span></div>" +
                "</div>" +
                "<div class='form-group row'>" +
                "<label class='col-3'>Gültig von...</label>" +
                "<input type='date' value='" + validSince + "' id='validSince" + i + "'/>" +
                "<div class='info'><i class='icon-info-sign'></i><span class='extra-info'>Hier handelt es sich um das Startdatum der Gültigkeit der Shapefile </span></div>" +
                "</div>" +
                "<div class='form-group row'>" +
                "<label class='col-3'>Gültig bis...</label>" +
                "<input type='date' value='" + validUntil + "' id='validUntil" + i + "'/>" +
                "<div class='info'><i class='icon-info-sign'></i><span class='extra-info'>Hier handelt es sich um das Enddatum der Gültigkeit der Shapefile </span></div>" +
                "</div>" +
                "<div class='form-group row'>" +
                "<label class='col-3'>Klassifizierung</label>" +
                "<div id='classificationDropDown" + shapeId + "' class='col-9'></div>" +
                "</div>" +
                "<div id='" + mapId + "' class='map'>" +
                "</div>" +
                "<button type='button' class='btn btn-primary' id='update" + shapeId + "'>Update</button>" +
                "</form><hr>");

        $("#importedShapes").append(importedShapeForm);

        let dropdown = classificationDropDown.cloneNode(true);

        $("#classificationDropDown" + shapeId).append(dropdown);

        let $select = $(dropdown).selectize({
            persist: false,
            valueField: "id",
            labelField: "subclassName",
            searchField: ["id", "name", "subclassName"],
            options: OHDMClasses,
            create: false,
            render: {
                item: function (item, escape) {
                    return (
                        "<div style='display: flex; gap: 8px; width: 95%;'>" +
                        '<span class="classificationID">' + escape(item.id) + "</span>" + " - " +
                        '<span class="subclassName">' + escape(item.subclassName) + "</span>" +
                        '<span class="classificationName">' + escape(item.name) + "</span>" +
                        "</div>"
                    );
                },
                option: function (item, escape) {
                    return (
                        "<div style='display: flex; gap: 8px; overflow: hidden'>" +
                        '<span class="classificationID">' + escape(item.id) + "</span>" + " - " +
                        '<span class="subclassName">' + escape(item.subclassName) + "</span>" +
                        '<span class="classificationName">' + escape(item.name) + "</span>" +
                        "</div>"
                    );
                },
            },
        });

        let selectize = $select[0].selectize;
        if (classificationId) {
            selectize.setValue([(classificationId)]);
        }

        $("#update" + shapeId).click(function () {
            updateShape(i);
        });

        var geojsonObject =
            {
                "type": "FeatureCollection",
                "crs": {
                    "type": "name",
                    "properties": {
                        "name": "EPSG:4326"
                    }
                },
                "features": [{"type": "Feature", "properties": {}, "geometry": geoJsonObj}]
            };

        let vectorSource = new ol.source.Vector({
            features: (new ol.format.GeoJSON()).readFeatures(geojsonObject)
        });

        let vectorLayer = new ol.layer.Vector({
            source: vectorSource
        });

        let center = [0, 0];
        if (geoJsonObj.coordinates[0][0][0])
            center = geoJsonObj.coordinates[0][0][0];

        let view = new ol.View({
            projection: 'EPSG:4326',
            center: center
        })
        let map = new ol.Map({
            target: mapId,
            layers: [
                new ol.layer.Tile({
                    source: new ol.source.OSM()
                }),
                vectorLayer
            ],
            view: view
        });
        view.fit(vectorSource.getFeatures()[0].getGeometry(), {padding: [30,30,30,30]})
    }
}

function getDate(stringDate) {
    let parsedDate = new Date(stringDate).toISOString();

    return parsedDate.split("T")[0];
}

function updateShape(arrayId) {
    let importedShape = importedShapes[arrayId];

    let id = importedShapes[arrayId].id;
    let newName = $("#name" + arrayId).val();
    let newSince = $("#validSince" + arrayId).val();
    let newUntil = $("#validUntil" + arrayId).val();
    let newClass = $("#class" + arrayId).val();

    let updateObj = {};
    updateObj.id = id;
    updateObj.name = newName;
    updateObj.validSince = newSince;
    updateObj.validUntil = newUntil;
    updateObj.classificationId = newClass;
    sendUpdateObj(updateObj);
}

function sendUpdateObj(obj) {
    let key = $("#key").val();
    let xhr = new XMLHttpRequest();
    let url = baseUrl + "ShapeUpdate";

    let formData = new FormData();

    formData.append("tableName", key);
    formData.append("shapeData", JSON.stringify(obj));

    xhr.open("POST", url, true);

    xhr.onload = function (e) {
        if (this.status === 200) {
            let data = this.response;
            let dataObj = JSON.parse(data);

            console.log(dataObj);

        }
    };
    xhr.send(formData);
}

function getUrlVars() {
    var vars = {};
    var parts = window.location.href.replace(/[?&]+([^=&]+)=([^&]*)/gi, function (m, key, value) {
        vars[key] = value;
    });
    return vars;
}

function sendDataWithoutKey() {

    let xhr = new XMLHttpRequest();
    let url = baseUrl + "ShapeUpdate";

    xhr.open("GET", url, true);

    xhr.onload = function (e) {
        if (this.status === 200) {
            let data = this.response;
            let dataObj = JSON.parse(data);

            console.log(dataObj);
            $("#importedShapes").empty();
            $("#importTables").empty();
            displayTables(dataObj);
            //importedShapes = dataObj.importedShapes;
        }
    };
    xhr.send();
}

function displayTables(tables) {
    let table = $("#importTables")

    let tableHead = $("<div class=''><table class='table table-striped table-hover' style='width=90%'>" +
        "<thead class='thead-light'>" +
        "<tr>" +
        "<th scope='col'>#</th>" +
        "<th scope='col'>Table Name</th>" +
        "<th scope='col'>-</th>" +
        "<th scope='col'>-</th>" +
        "</tr>" +
        "</thead>" +
        "<tbody id='tableBody'>")

    table.append(tableHead);

    let tableBody = $("#tableBody")
    for (let i = 0; i < tables.length; i++) {
        let tableName = tables[i];
        let tableRow = $("<tr>" +
            "<th scope='row'>" + (i + 1) + "</th>" +
            "<td>" +
            "<a href='ShapeUpdate.html?tableKey=" + tableName + "'>" + tableName + "</a>" +
            "</td>" +
            "<td></td>"+
            "<td></td>"+
            "</tr>")
        tableBody.append(tableRow);
    }
    table.append($("</tbody></table></div>"))

}

