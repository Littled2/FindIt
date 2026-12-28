onRecordBeforeCreateRequest((e) => {    
    e.record.set("printSettings", `{
        "colSpacing": "0",
        "fontSize": 11,
        "margin": {
            "bottom": "6.75mm",
            "left": "0",
            "right": "0",
            "top": "6.75mm"
        },
        "numCols": 2,
        "numRows": 9,
        "rowSpacing": "0"
        }`
    )
}, "users")