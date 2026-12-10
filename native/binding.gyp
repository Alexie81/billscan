{
    "targets": [
        {
            "target_name": "billscan_native",
            "sources": [
                "engine.cpp"
            ],
            "dependencies": [
                "<!(node -p \"require('node-addon-api').targets\"):node_addon_api"
            ]
        }
    ]
}